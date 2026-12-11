import type {
  ChatChoice,
  ChatLine,
  ChatSimScenario,
  ChatStep,
  EmailAttachment,
  EmailBodySegment,
  EmailLink,
  EmailMessage,
  EmailSimulatorScenario,
  EmailWording,
  PasswordBuilderScenario,
  PasswordRequirement,
  PasswordTip,
  PasteCase,
  PasteDecisionScenario,
  ScamCard,
  ScamCardsScenario,
  Scenario,
} from "@/types/scenario";

/** Bounds for the admin JSON editor. Generous enough for the shipped scenarios. */
export const scenarioLimits = {
  json: 100_000,
  id: 60,
  title: 160,
  prompt: 2000,
  text: 2500,
  short: 200,
  segment: 2000,
  url: 300,
  fragment: 40,
  fragments: 20,
  requirements: 12,
  tips: 8,
  cases: 12,
  cards: 12,
  steps: 24,
  lines: 8,
  choices: 6,
  segments: 40,
  flags: 20,
  minLength: 128,
  minWords: 12,
} as const;

export const scenarioTypeValues = [
  "email-simulator",
  "password-builder",
  "paste-decision",
  "chat-sim",
  "scam-cards",
] as const;

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_ISSUES = 12;

/**
 * The email player uses this id for the sender row.
 * A wording, link, or attachment cannot take it.
 */
const SENDER_FLAG_ID = "sender";

export type ScenarioJsonContext = {
  moduleIds: readonly string[];
  /** Ids already used by other scenarios. */
  takenIds: readonly string[];
  /** When set, the JSON id must stay the same. */
  lockedId?: string;
  /** When set, moduleId must be this module. */
  requiredModuleId?: string;
};

export type ScenarioJsonResult =
  | { ok: true; scenario: Scenario }
  | { ok: false; issues: readonly string[] };

type Issues = string[];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function push(issues: Issues, message: string) {
  if (issues.length < MAX_ISSUES) {
    issues.push(message);
  }
}

export function isScenarioType(value: string): value is Scenario["type"] {
  return scenarioTypeValues.some((type) => type === value);
}

function isSlug(value: string): boolean {
  return value.length >= 3 && value.length <= scenarioLimits.id && slugPattern.test(value);
}

function readSlug(issues: Issues, value: unknown, path: string): string {
  if (typeof value !== "string") {
    push(issues, `${path} must be text.`);
    return "";
  }
  const id = value.trim();
  if (!isSlug(id)) {
    push(
      issues,
      `${path} must use lowercase letters, numbers, and hyphens, with at least 3 characters.`,
    );
    return "";
  }
  return id;
}

function readText(issues: Issues, value: unknown, path: string, max: number): string {
  if (typeof value !== "string") {
    push(issues, `${path} must be text.`);
    return "";
  }
  const text = value.trim();
  if (text.length === 0) {
    push(issues, `${path} is required.`);
    return "";
  }
  if (text.length > max) {
    push(issues, `${path} must be ${max} characters or fewer.`);
    return "";
  }
  return text;
}

function readBool(issues: Issues, value: unknown, path: string): boolean {
  if (typeof value !== "boolean") {
    push(issues, `${path} must be true or false.`);
    return false;
  }
  return value;
}

function readInt(issues: Issues, value: unknown, path: string, min: number, max: number): number | null {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    push(issues, `${path} must be a whole number.`);
    return null;
  }
  if (value < min || value > max) {
    push(issues, `${path} must be from ${min} to ${max}.`);
    return null;
  }
  return value;
}

function readList(issues: Issues, value: unknown, path: string, max: number): unknown[] {
  if (!Array.isArray(value)) {
    push(issues, `${path} must be a list.`);
    return [];
  }
  if (value.length > max) {
    push(issues, `${path} can include at most ${max} items.`);
  }
  return value.slice(0, max);
}

function takeId(issues: Issues, seen: Set<string>, id: string, path: string): boolean {
  if (!id) {
    return false;
  }
  if (id === SENDER_FLAG_ID) {
    push(issues, `${path} cannot be "sender". That id is used for the sender row.`);
    return false;
  }
  if (seen.has(id)) {
    push(issues, `${path} repeats "${id}".`);
    return false;
  }
  seen.add(id);
  return true;
}

function readRequirement(issues: Issues, value: unknown, path: string): PasswordRequirement | null {
  if (!isRecord(value) || typeof value.type !== "string") {
    push(issues, `${path} must be an object with a type.`);
    return null;
  }
  const label = readText(issues, value.label, `${path}.label`, scenarioLimits.short);
  switch (value.type) {
    case "min-length": {
      const length = readInt(issues, value.length, `${path}.length`, 1, scenarioLimits.minLength);
      if (!label || length === null) {
        return null;
      }
      return { type: "min-length", length, label };
    }
    case "min-words": {
      const count = readInt(issues, value.count, `${path}.count`, 1, scenarioLimits.minWords);
      if (!label || count === null) {
        return null;
      }
      return { type: "min-words", count, label };
    }
    case "uppercase":
    case "lowercase":
    case "digit":
    case "symbol":
      return label ? { type: value.type, label } : null;
    case "excludes": {
      const fragments = readList(issues, value.fragments, `${path}.fragments`, scenarioLimits.fragments);
      const cleaned: string[] = [];
      fragments.forEach((fragment, index) => {
        const text = readText(issues, fragment, `${path}.fragments[${index}]`, scenarioLimits.fragment);
        if (text) {
          cleaned.push(text);
        }
      });
      if (Array.isArray(value.fragments) && value.fragments.length === 0) {
        push(issues, `${path}.fragments needs at least one word or phrase.`);
      }
      if (!label || cleaned.length === 0) {
        return null;
      }
      return { type: "excludes", fragments: cleaned, label };
    }
    default:
      push(
        issues,
        `${path}.type must be min-length, min-words, uppercase, lowercase, digit, symbol, or excludes.`,
      );
      return null;
  }
}

function readEmail(issues: Issues, value: Record<string, unknown>, base: ScenarioBaseFields): EmailSimulatorScenario | null {
  const phishing = readBool(issues, value.phishing, "phishing");
  const verdictExplanation = readText(issues, value.verdictExplanation, "verdictExplanation", scenarioLimits.text);
  if (!isRecord(value.message)) {
    push(issues, "message must be an object.");
    return null;
  }
  const message = value.message;
  const fromName = readText(issues, message.fromName, "message.fromName", scenarioLimits.short);
  const fromAddress = readText(issues, message.fromAddress, "message.fromAddress", scenarioLimits.short);
  const senderSuspicious = readBool(issues, message.senderSuspicious, "message.senderSuspicious");
  const senderExplanation = readText(issues, message.senderExplanation, "message.senderExplanation", scenarioLimits.text);
  const subject = readText(issues, message.subject, "message.subject", scenarioLimits.short);
  const displayTime = readText(issues, message.displayTime, "message.displayTime", scenarioLimits.short);
  const seen = new Set<string>();
  const wordings: EmailWording[] = [];
  readList(issues, message.wordings, "message.wordings", scenarioLimits.flags).forEach((item, index) => {
    const path = `message.wordings[${index}]`;
    if (!isRecord(item)) {
      push(issues, `${path} must be an object.`);
      return;
    }
    const id = readSlug(issues, item.id, `${path}.id`);
    if (!takeId(issues, seen, id, `${path}.id`)) {
      return;
    }
    const text = readText(issues, item.text, `${path}.text`, scenarioLimits.text);
    const explanation = readText(issues, item.explanation, `${path}.explanation`, scenarioLimits.text);
    const suspicious = readBool(issues, item.suspicious, `${path}.suspicious`);
    if (text && explanation) {
      wordings.push({ id, text, suspicious, explanation });
    }
  });
  const links: EmailLink[] = [];
  readList(issues, message.links, "message.links", scenarioLimits.flags).forEach((item, index) => {
    const path = `message.links[${index}]`;
    if (!isRecord(item)) {
      push(issues, `${path} must be an object.`);
      return;
    }
    const id = readSlug(issues, item.id, `${path}.id`);
    if (!takeId(issues, seen, id, `${path}.id`)) {
      return;
    }
    const label = readText(issues, item.label, `${path}.label`, scenarioLimits.short);
    const url = readText(issues, item.url, `${path}.url`, scenarioLimits.url);
    if (url && !/^https?:\/\/\S+$/.test(url)) {
      push(issues, `${path}.url must start with http:// or https://.`);
    }
    const explanation = readText(issues, item.explanation, `${path}.explanation`, scenarioLimits.text);
    const suspicious = readBool(issues, item.suspicious, `${path}.suspicious`);
    if (label && url && explanation) {
      links.push({ id, label, url, suspicious, explanation });
    }
  });
  const attachments: EmailAttachment[] = [];
  readList(issues, message.attachments, "message.attachments", scenarioLimits.flags).forEach((item, index) => {
    const path = `message.attachments[${index}]`;
    if (!isRecord(item)) {
      push(issues, `${path} must be an object.`);
      return;
    }
    const id = readSlug(issues, item.id, `${path}.id`);
    if (!takeId(issues, seen, id, `${path}.id`)) {
      return;
    }
    const fileName = readText(issues, item.fileName, `${path}.fileName`, scenarioLimits.short);
    const explanation = readText(issues, item.explanation, `${path}.explanation`, scenarioLimits.text);
    const suspicious = readBool(issues, item.suspicious, `${path}.suspicious`);
    if (fileName && explanation) {
      attachments.push({ id, fileName, suspicious, explanation });
    }
  });
  const segments: EmailBodySegment[] = [];
  const usedWordings = new Set<string>();
  const usedLinks = new Set<string>();
  const segmentList = readList(issues, message.segments, "message.segments", scenarioLimits.segments);
  if (Array.isArray(message.segments) && message.segments.length === 0) {
    push(issues, "message.segments needs at least one part.");
  }
  segmentList.forEach((item, index) => {
    const path = `message.segments[${index}]`;
    if (!isRecord(item) || typeof item.type !== "string") {
      push(issues, `${path} must be an object with a type.`);
      return;
    }
    if (item.type === "text") {
      if (typeof item.text !== "string" || item.text.length === 0) {
        push(issues, `${path}.text must be text.`);
        return;
      }
      if (item.text.length > scenarioLimits.segment) {
        push(issues, `${path}.text must be ${scenarioLimits.segment} characters or fewer.`);
        return;
      }
      segments.push({ type: "text", text: item.text });
      return;
    }
    if (item.type === "wording") {
      const wordingId = readSlug(issues, item.wordingId, `${path}.wordingId`);
      if (!wordingId) {
        return;
      }
      if (!wordings.some((wording) => wording.id === wordingId)) {
        push(issues, `${path}.wordingId "${wordingId}" is not defined.`);
        return;
      }
      usedWordings.add(wordingId);
      segments.push({ type: "wording", wordingId });
      return;
    }
    if (item.type === "link") {
      const linkId = readSlug(issues, item.linkId, `${path}.linkId`);
      if (!linkId) {
        return;
      }
      if (!links.some((link) => link.id === linkId)) {
        push(issues, `${path}.linkId "${linkId}" is not defined.`);
        return;
      }
      usedLinks.add(linkId);
      segments.push({ type: "link", linkId });
      return;
    }
    push(issues, `${path}.type must be text, wording, or link.`);
  });
  for (const wording of wordings) {
    if (!usedWordings.has(wording.id)) {
      push(issues, `message.wordings "${wording.id}" is not used in message.segments.`);
    }
  }
  for (const link of links) {
    if (!usedLinks.has(link.id)) {
      push(issues, `message.links "${link.id}" is not used in message.segments.`);
    }
  }
  if (!fromName || !fromAddress || !subject || !displayTime || !senderExplanation || !verdictExplanation) {
    return null;
  }
  if (segments.length === 0) {
    return null;
  }
  const email: EmailMessage = {
    fromName,
    fromAddress,
    senderSuspicious,
    senderExplanation,
    subject,
    displayTime,
    segments,
    links,
    wordings,
    attachments,
  };
  return { ...base, type: "email-simulator", phishing, verdictExplanation, message: email };
}

function readPassword(issues: Issues, value: Record<string, unknown>, base: ScenarioBaseFields): PasswordBuilderScenario | null {
  const successFeedback = readText(issues, value.successFeedback, "successFeedback", scenarioLimits.text);
  const requirements: PasswordRequirement[] = [];
  const requirementList = readList(issues, value.requirements, "requirements", scenarioLimits.requirements);
  if (Array.isArray(value.requirements) && value.requirements.length === 0) {
    push(issues, "requirements needs at least one check.");
  }
  requirementList.forEach((item, index) => {
    const requirement = readRequirement(issues, item, `requirements[${index}]`);
    if (requirement) {
      requirements.push(requirement);
    }
  });
  const tips: PasswordTip[] = [];
  const tipIds = new Set<string>();
  readList(issues, value.tips, "tips", scenarioLimits.tips).forEach((item, index) => {
    const path = `tips[${index}]`;
    if (!isRecord(item)) {
      push(issues, `${path} must be an object.`);
      return;
    }
    const id = readSlug(issues, item.id, `${path}.id`);
    if (id && tipIds.has(id)) {
      push(issues, `${path}.id repeats "${id}".`);
      return;
    }
    if (id) {
      tipIds.add(id);
    }
    const title = readText(issues, item.title, `${path}.title`, scenarioLimits.short);
    const body = readText(issues, item.body, `${path}.body`, scenarioLimits.text);
    if (id && title && body) {
      tips.push({ id, title, body });
    }
  });
  if (!successFeedback || requirements.length === 0) {
    return null;
  }
  return { ...base, type: "password-builder", requirements, successFeedback, tips };
}

function readPaste(issues: Issues, value: Record<string, unknown>, base: ScenarioBaseFields): PasteDecisionScenario | null {
  const cases: PasteCase[] = [];
  const seen = new Set<string>();
  const list = readList(issues, value.cases, "cases", scenarioLimits.cases);
  if (Array.isArray(value.cases) && value.cases.length === 0) {
    push(issues, "cases needs at least one snippet.");
  }
  list.forEach((item, index) => {
    const path = `cases[${index}]`;
    if (!isRecord(item)) {
      push(issues, `${path} must be an object.`);
      return;
    }
    const id = readSlug(issues, item.id, `${path}.id`);
    if (id && seen.has(id)) {
      push(issues, `${path}.id repeats "${id}".`);
      return;
    }
    if (id) {
      seen.add(id);
    }
    const label = readText(issues, item.label, `${path}.label`, scenarioLimits.short);
    const context = readText(issues, item.context, `${path}.context`, scenarioLimits.text);
    const clipboardText = readText(issues, item.clipboardText, `${path}.clipboardText`, scenarioLimits.text);
    const pastingIsSafe = readBool(issues, item.pastingIsSafe, `${path}.pastingIsSafe`);
    const feedback = readText(issues, item.feedback, `${path}.feedback`, scenarioLimits.text);
    if (id && label && context && clipboardText && feedback) {
      cases.push({ id, label, context, clipboardText, pastingIsSafe, feedback });
    }
  });
  if (cases.length === 0) {
    return null;
  }
  return { ...base, type: "paste-decision", cases };
}

function readChat(issues: Issues, value: Record<string, unknown>, base: ScenarioBaseFields): ChatSimScenario | null {
  const contactName = readText(issues, value.contactName, "contactName", scenarioLimits.short);
  const channel = readText(issues, value.channel, "channel", scenarioLimits.short);
  const seen = new Set<string>();
  const steps: ChatStep[] = [];
  const list = readList(issues, value.steps, "steps", scenarioLimits.steps);
  if (Array.isArray(value.steps) && value.steps.length === 0) {
    push(issues, "steps needs at least one step.");
  }
  list.forEach((item, index) => {
    const path = `steps[${index}]`;
    if (!isRecord(item)) {
      push(issues, `${path} must be an object.`);
      return;
    }
    const id = readSlug(issues, item.id, `${path}.id`);
    if (!takeChatId(issues, seen, id, `${path}.id`)) {
      return;
    }
    const lines: ChatLine[] = [];
    const lineList = readList(issues, item.lines, `${path}.lines`, scenarioLimits.lines);
    if (Array.isArray(item.lines) && item.lines.length === 0) {
      push(issues, `${path}.lines needs at least one line.`);
    }
    lineList.forEach((line, lineIndex) => {
      const linePath = `${path}.lines[${lineIndex}]`;
      if (!isRecord(line)) {
        push(issues, `${linePath} must be an object.`);
        return;
      }
      const lineId = readSlug(issues, line.id, `${linePath}.id`);
      if (!takeChatId(issues, seen, lineId, `${linePath}.id`)) {
        return;
      }
      if (line.speaker !== "contact" && line.speaker !== "learner") {
        push(issues, `${linePath}.speaker must be contact or learner.`);
        return;
      }
      const text = readText(issues, line.text, `${linePath}.text`, scenarioLimits.text);
      if (text) {
        lines.push({ id: lineId, speaker: line.speaker, text });
      }
    });
    const choices: ChatChoice[] = [];
    readList(issues, item.choices, `${path}.choices`, scenarioLimits.choices).forEach((choice, choiceIndex) => {
      const choicePath = `${path}.choices[${choiceIndex}]`;
      if (!isRecord(choice)) {
        push(issues, `${choicePath} must be an object.`);
        return;
      }
      const choiceId = readSlug(issues, choice.id, `${choicePath}.id`);
      if (!takeChatId(issues, seen, choiceId, `${choicePath}.id`)) {
        return;
      }
      const text = readText(issues, choice.text, `${choicePath}.text`, scenarioLimits.text);
      const safe = readBool(issues, choice.safe, `${choicePath}.safe`);
      const feedback = readText(issues, choice.feedback, `${choicePath}.feedback`, scenarioLimits.text);
      let nextStepId: string | undefined;
      if ("nextStepId" in choice && choice.nextStepId !== undefined) {
        nextStepId = readSlug(issues, choice.nextStepId, `${choicePath}.nextStepId`);
      }
      if (text && feedback) {
        choices.push(nextStepId ? { id: choiceId, text, safe, feedback, nextStepId } : { id: choiceId, text, safe, feedback });
      }
    });
    if (id && lines.length > 0) {
      steps.push({ id, lines, choices });
    }
  });
  const stepIds = new Set(steps.map((step) => step.id));
  for (const step of steps) {
    for (const choice of step.choices) {
      if (choice.nextStepId && !stepIds.has(choice.nextStepId)) {
        push(issues, `Choice "${choice.id}" points at missing step "${choice.nextStepId}".`);
      }
    }
  }
  if (!contactName || !channel || steps.length === 0) {
    return null;
  }
  return { ...base, type: "chat-sim", contactName, channel, steps };
}

function takeChatId(issues: Issues, seen: Set<string>, id: string, path: string): boolean {
  if (!id) {
    return false;
  }
  if (seen.has(id)) {
    push(issues, `${path} repeats "${id}".`);
    return false;
  }
  seen.add(id);
  return true;
}

function readScam(issues: Issues, value: Record<string, unknown>, base: ScenarioBaseFields): ScamCardsScenario | null {
  const cards: ScamCard[] = [];
  const seen = new Set<string>();
  const list = readList(issues, value.cards, "cards", scenarioLimits.cards);
  if (Array.isArray(value.cards) && value.cards.length === 0) {
    push(issues, "cards needs at least one card.");
  }
  list.forEach((item, index) => {
    const path = `cards[${index}]`;
    if (!isRecord(item)) {
      push(issues, `${path} must be an object.`);
      return;
    }
    const id = readSlug(issues, item.id, `${path}.id`);
    if (id && seen.has(id)) {
      push(issues, `${path}.id repeats "${id}".`);
      return;
    }
    if (id) {
      seen.add(id);
    }
    if (item.kind !== "message" && item.kind !== "profile" && item.kind !== "voice-note") {
      push(issues, `${path}.kind must be message, profile, or voice-note.`);
      return;
    }
    const title = readText(issues, item.title, `${path}.title`, scenarioLimits.short);
    const body = readText(issues, item.body, `${path}.body`, scenarioLimits.text);
    if (item.verdict !== "scam" && item.verdict !== "genuine") {
      push(issues, `${path}.verdict must be scam or genuine.`);
      return;
    }
    const feedback = readText(issues, item.feedback, `${path}.feedback`, scenarioLimits.text);
    if (id && title && body && feedback) {
      cards.push({ id, kind: item.kind, title, body, verdict: item.verdict, feedback });
    }
  });
  if (cards.length === 0) {
    return null;
  }
  return { ...base, type: "scam-cards", cards };
}

type ScenarioBaseFields = {
  id: string;
  moduleId: string;
  title: string;
  prompt: string;
};

function fail(issues: Issues): ScenarioJsonResult {
  return {
    ok: false,
    issues: issues.length > 0 ? issues : ["The scenario JSON is not valid."],
  };
}

/** Checks a parsed value against the Scenario types. */
export function parseScenarioValue(value: unknown, context: ScenarioJsonContext): ScenarioJsonResult {
  if (!isRecord(value)) {
    return { ok: false, issues: ["The scenario JSON must be an object."] };
  }
  const issues: Issues = [];
  const id = readIdentity(issues, value.id, context);
  const moduleId = readModuleId(issues, value.moduleId, context);
  const title = readText(issues, value.title, "title", scenarioLimits.title);
  const prompt = readText(issues, value.prompt, "prompt", scenarioLimits.prompt);
  const type = typeof value.type === "string" ? value.type : "";
  if (!isScenarioType(type)) {
    push(
      issues,
      "type must be email-simulator, password-builder, paste-decision, chat-sim, or scam-cards.",
    );
    return fail(issues);
  }
  const base: ScenarioBaseFields = {
    id: id || "placeholder-id",
    moduleId: moduleId || context.requiredModuleId || context.moduleIds[0] || "placeholder-module",
    title: title || "Untitled",
    prompt: prompt || "Prompt",
  };
  const scenario =
    type === "email-simulator"
      ? readEmail(issues, value, base)
      : type === "password-builder"
        ? readPassword(issues, value, base)
        : type === "paste-decision"
          ? readPaste(issues, value, base)
          : type === "chat-sim"
            ? readChat(issues, value, base)
            : readScam(issues, value, base);
  if (issues.length > 0 || !scenario) {
    return fail(issues);
  }
  return { ok: true, scenario };
}

function readIdentity(issues: Issues, value: unknown, context: ScenarioJsonContext): string {
  if (typeof value !== "string") {
    push(issues, "id must be text.");
    return "";
  }
  const id = value.trim();
  if (context.lockedId && id !== context.lockedId) {
    push(issues, `id must stay "${context.lockedId}".`);
    return "";
  }
  if (!isSlug(id)) {
    push(issues, "id must use lowercase letters, numbers, and hyphens, with at least 3 characters.");
    return "";
  }
  if (context.takenIds.includes(id)) {
    push(issues, "Another scenario already uses that id.");
    return "";
  }
  return id;
}

function readModuleId(issues: Issues, value: unknown, context: ScenarioJsonContext): string {
  if (typeof value !== "string") {
    push(issues, "moduleId must be text.");
    return "";
  }
  const moduleId = value.trim();
  if (context.requiredModuleId && moduleId !== context.requiredModuleId) {
    push(issues, `moduleId must be "${context.requiredModuleId}".`);
    return "";
  }
  if (!context.moduleIds.includes(moduleId)) {
    push(issues, "moduleId must match a module in the admin list.");
    return "";
  }
  return moduleId;
}

/** Parses the editor text and checks it against the Scenario types. */
export function parseScenarioJson(raw: string, context: ScenarioJsonContext): ScenarioJsonResult {
  if (raw.length > scenarioLimits.json) {
    return {
      ok: false,
      issues: [`The scenario JSON must be ${scenarioLimits.json} characters or fewer.`],
    };
  }
  let value: unknown;
  try {
    value = JSON.parse(raw) as unknown;
  } catch {
    return { ok: false, issues: ["The scenario is not valid JSON. Check commas and quotes."] };
  }
  return parseScenarioValue(value, context);
}

export function formatScenarioJson(scenario: Scenario): string {
  return JSON.stringify(scenario, null, 2);
}

export function scenarioTemplate(type: Scenario["type"], moduleId: string, id: string): Scenario {
  switch (type) {
    case "email-simulator":
      return {
        id,
        moduleId,
        type: "email-simulator",
        title: "New email",
        prompt: "Mark each suspicious part, then decide if the message is safe or phishing.",
        phishing: true,
        verdictExplanation: "Explain why this message is phishing or safe.",
        message: {
          fromName: "Office name",
          fromAddress: "desk@example.com",
          senderSuspicious: true,
          senderExplanation: "Explain what the sender address shows.",
          subject: "Subject line",
          displayTime: "Today, 9:00",
          wordings: [
            {
              id: "greeting",
              text: "Dear student",
              suspicious: false,
              explanation: "A greeting on its own is not a red flag.",
            },
          ],
          links: [
            {
              id: "main-link",
              label: "Open the page",
              url: "https://example.com/login",
              suspicious: true,
              explanation: "Explain what this address shows.",
            },
          ],
          attachments: [],
          segments: [
            { type: "wording", wordingId: "greeting" },
            { type: "text", text: " " },
            { type: "link", linkId: "main-link" },
          ],
        },
      };
    case "password-builder":
      return {
        id,
        moduleId,
        type: "password-builder",
        title: "Build a passphrase",
        prompt: "Create a passphrase that meets every check.",
        requirements: [{ type: "min-length", length: 16, label: "At least 16 characters" }],
        successFeedback: "Explain what the learner should do with a passphrase that passes.",
        tips: [
          {
            id: "length",
            title: "Length",
            body: "A longer passphrase is harder to guess than a short one with a symbol added.",
          },
        ],
      };
    case "paste-decision":
      return {
        id,
        moduleId,
        type: "paste-decision",
        title: "Should I paste this?",
        prompt: "Read the snippet and decide whether it is safe to paste.",
        cases: [
          {
            id: "sample-case",
            label: "Sample snippet",
            context: "Where the learner is about to paste it.",
            clipboardText: "Describe the text on the clipboard.",
            pastingIsSafe: false,
            feedback: "Explain the safer choice.",
          },
        ],
      };
    case "chat-sim":
      return {
        id,
        moduleId,
        type: "chat-sim",
        title: "New chat",
        prompt: "Read the message and pick a reply.",
        contactName: "Contact name",
        channel: "WhatsApp",
        steps: [
          {
            id: "open",
            lines: [
              {
                id: "open-line",
                speaker: "contact",
                text: "The message the contact sends.",
              },
            ],
            choices: [
              {
                id: "open-reply",
                text: "The learner's reply.",
                safe: true,
                feedback: "Explain why this reply is safer or not.",
              },
            ],
          },
        ],
      };
    case "scam-cards":
      return {
        id,
        moduleId,
        type: "scam-cards",
        title: "Spot the scam",
        prompt: "Read the card and choose Real or Scam.",
        cards: [
          {
            id: "sample-card",
            kind: "message",
            title: "Sample card",
            body: "The message, profile, or voice-note transcript.",
            verdict: "scam",
            feedback: "Explain the tells.",
          },
        ],
      };
  }
}

export function scenarioTemplateJson(type: Scenario["type"], moduleId: string, id: string): string {
  return formatScenarioJson(scenarioTemplate(type, moduleId, id));
}
