import { modules } from "@/data/modules";
import { passphraseWords } from "@/data/passphrase-words";
import { passwordHygieneScenarios } from "@/data/scenarios/password-hygiene";
import { phishingScenarios } from "@/data/scenarios/phishing";
import { safeAiUsageScenarios } from "@/data/scenarios/safe-ai-usage";
import { socialEngineeringScenarios } from "@/data/scenarios/social-engineering";
import { spotAiScamScenarios } from "@/data/scenarios/spot-ai-scam";
import {
  EASY_GUESSES,
  assertPasswordStrengthSamples,
  checkPasswordRequirements,
} from "@/lib/password-strength";
import type {
  ChatSimScenario,
  ChatStep,
  EmailSimulatorScenario,
  PasswordBuilderScenario,
  PasteDecisionScenario,
  ScamCardKind,
  ScamCardsScenario,
  ScamVerdict,
} from "@/types/scenario";

function fail(message: string): never {
  throw new Error(`Email scenarios: ${message}`);
}

function assertEmail(scenario: EmailSimulatorScenario, seenIds: Set<string>) {
  if (scenario.type !== "email-simulator") {
    fail(`${scenario.id} is not an email scenario`);
  }
  if (!scenario.phishing) {
    fail(`${scenario.id} is not marked as phishing`);
  }
  if (seenIds.has(scenario.id)) {
    fail(`duplicate id ${scenario.id}`);
  }
  seenIds.add(scenario.id);

  if (!scenario.title.trim() || !scenario.prompt.trim() || !scenario.verdictExplanation.trim()) {
    fail(`${scenario.id} is missing a title, prompt, or verdict explanation`);
  }
  if (!modules.some((courseModule) => courseModule.id === scenario.moduleId)) {
    fail(`${scenario.id} uses an unknown module`);
  }

  const { message } = scenario;
  if (!message.fromName.trim() || !message.fromAddress.trim() || !message.subject.trim()) {
    fail(`${scenario.id} is missing a sender or subject`);
  }
  if (!message.displayTime.trim() || !message.senderExplanation.trim()) {
    fail(`${scenario.id} is missing the time or the sender explanation`);
  }
  if (message.segments.length === 0) {
    fail(`${scenario.id} has an empty body`);
  }

  const flagIds = new Set<string>(["sender"]);
  for (const wording of message.wordings) {
    if (flagIds.has(wording.id)) {
      fail(`${scenario.id} repeats id ${wording.id}`);
    }
    flagIds.add(wording.id);
    if (!wording.text.trim() || !wording.explanation.trim()) {
      fail(`${scenario.id} wording ${wording.id} is empty`);
    }
  }
  for (const link of message.links) {
    if (flagIds.has(link.id)) {
      fail(`${scenario.id} repeats id ${link.id}`);
    }
    flagIds.add(link.id);
    if (!link.label.trim() || !link.explanation.trim()) {
      fail(`${scenario.id} link ${link.id} is empty`);
    }
    if (!link.url.startsWith("http://") && !link.url.startsWith("https://")) {
      fail(`${scenario.id} link ${link.id} needs a full address`);
    }
  }
  for (const attachment of message.attachments) {
    if (flagIds.has(attachment.id)) {
      fail(`${scenario.id} repeats id ${attachment.id}`);
    }
    flagIds.add(attachment.id);
    if (!attachment.fileName.trim() || !attachment.explanation.trim()) {
      fail(`${scenario.id} attachment ${attachment.id} is empty`);
    }
  }

  const usedWordings = new Set<string>();
  const usedLinks = new Set<string>();
  for (const segment of message.segments) {
    if (segment.type === "text") {
      if (segment.text.length === 0) {
        fail(`${scenario.id} has an empty text segment`);
      }
      continue;
    }
    if (segment.type === "wording") {
      if (!message.wordings.some((wording) => wording.id === segment.wordingId)) {
        fail(`${scenario.id} wording ${segment.wordingId} is not defined`);
      }
      usedWordings.add(segment.wordingId);
      continue;
    }
    if (!message.links.some((link) => link.id === segment.linkId)) {
      fail(`${scenario.id} link ${segment.linkId} is not defined`);
    }
    usedLinks.add(segment.linkId);
  }

  for (const wording of message.wordings) {
    if (!usedWordings.has(wording.id)) {
      fail(`${scenario.id} wording ${wording.id} is not in the body`);
    }
  }
  for (const link of message.links) {
    if (!usedLinks.has(link.id)) {
      fail(`${scenario.id} link ${link.id} is not in the body`);
    }
  }
  if (!message.wordings.some((wording) => !wording.suspicious)) {
    fail(`${scenario.id} has no safe wording to leave unmarked`);
  }

  const hasRedFlag =
    message.senderSuspicious ||
    message.wordings.some((wording) => wording.suspicious) ||
    message.links.some((link) => link.suspicious) ||
    message.attachments.some((attachment) => attachment.suspicious);
  if (!hasRedFlag) {
    fail(`${scenario.id} has no red flag`);
  }
}

export function assertEmailScenarios() {
  if (phishingScenarios.length !== 3) {
    fail("the phishing module does not have 3 email scenarios");
  }

  const seenIds = new Set<string>();
  const kinds = new Set<string>();
  for (const scenario of phishingScenarios) {
    if (scenario.moduleId !== "phishing") {
      fail(`${scenario.id} is not in the phishing module`);
    }
    assertEmail(scenario, seenIds);
    if (scenario.message.senderSuspicious) {
      kinds.add("sender");
    }
    if (scenario.message.wordings.some((wording) => wording.suspicious)) {
      kinds.add("wording");
    }
    if (scenario.message.links.some((link) => link.suspicious)) {
      kinds.add("link");
    }
    if (scenario.message.attachments.some((attachment) => attachment.suspicious)) {
      kinds.add("attachment");
    }
  }

  for (const kind of ["sender", "wording", "link", "attachment"]) {
    if (!kinds.has(kind)) {
      fail(`no suspicious ${kind} across the phishing scenarios`);
    }
  }
}

function failPassword(message: string): never {
  throw new Error(`Password scenarios: ${message}`);
}

function assertPassword(scenario: PasswordBuilderScenario, seenIds: Set<string>) {
  if (scenario.type !== "password-builder") {
    failPassword(`${scenario.id} is not a password scenario`);
  }
  if (seenIds.has(scenario.id)) {
    failPassword(`duplicate id ${scenario.id}`);
  }
  seenIds.add(scenario.id);

  if (!scenario.title.trim() || !scenario.prompt.trim() || !scenario.successFeedback.trim()) {
    failPassword(`${scenario.id} is missing a title, prompt, or success feedback`);
  }
  if (!modules.some((courseModule) => courseModule.id === scenario.moduleId)) {
    failPassword(`${scenario.id} uses an unknown module`);
  }

  const types = new Set(scenario.requirements.map((requirement) => requirement.type));
  for (const required of ["min-length", "min-words", "excludes"] as const) {
    if (!types.has(required)) {
      failPassword(`${scenario.id} is missing a ${required} check`);
    }
  }

  const labels = new Set<string>();
  for (const requirement of scenario.requirements) {
    if (!requirement.label.trim()) {
      failPassword(`${scenario.id} has a check with an empty label`);
    }
    if (labels.has(requirement.label)) {
      failPassword(`${scenario.id} repeats the label ${requirement.label}`);
    }
    labels.add(requirement.label);

    if (requirement.type === "min-length" && requirement.length < 12) {
      failPassword(`${scenario.id} asks for fewer than 12 characters`);
    }
    if (requirement.type === "min-words" && requirement.count < 4) {
      failPassword(`${scenario.id} asks for fewer than 4 words`);
    }
    if (requirement.type === "excludes") {
      const emptyFragment =
        requirement.fragments.length === 0 ||
        requirement.fragments.some((fragment) => !fragment.trim());
      if (emptyFragment) {
        failPassword(`${scenario.id} has an empty excluded fragment`);
      }
    }
  }

  const tipIds = new Set<string>();
  for (const tip of scenario.tips) {
    if (tipIds.has(tip.id)) {
      failPassword(`${scenario.id} repeats tip ${tip.id}`);
    }
    tipIds.add(tip.id);
    if (!tip.title.trim() || !tip.body.trim()) {
      failPassword(`${scenario.id} tip ${tip.id} is empty`);
    }
  }
  for (const tipId of ["length", "reuse", "2fa"]) {
    if (!tipIds.has(tipId)) {
      failPassword(`${scenario.id} is missing the ${tipId} tip`);
    }
  }
}

function assertPassphraseWords() {
  if (passphraseWords.length < 100) {
    failPassword("the suggestion list needs at least 100 words");
  }

  const seen = new Set<string>();
  for (const word of passphraseWords) {
    if (!/^[a-z]{3,12}$/.test(word)) {
      failPassword(`suggestion word "${word}" should be 3 to 12 lowercase letters`);
    }
    if (seen.has(word)) {
      failPassword(`duplicate suggestion word ${word}`);
    }
    seen.add(word);
    if (EASY_GUESSES.some((fragment) => word.includes(fragment))) {
      failPassword(`suggestion word ${word} contains an easy guess`);
    }
  }
}

export function assertPasswordScenarios() {
  assertPasswordStrengthSamples();
  assertPassphraseWords();

  if (passwordHygieneScenarios.length !== 1) {
    failPassword("the password hygiene module does not have 1 scenario");
  }

  const seenIds = new Set<string>(phishingScenarios.map((scenario) => scenario.id));
  for (const scenario of passwordHygieneScenarios) {
    if (scenario.moduleId !== "password-hygiene") {
      failPassword(`${scenario.id} is not in the password hygiene module`);
    }
    assertPassword(scenario, seenIds);

    const sample = checkPasswordRequirements("sun river market pencil", scenario.requirements);
    if (sample.some((check) => !check.met)) {
      failPassword(`${scenario.id} rejects the sample passphrase`);
    }

    const weak = checkPasswordRequirements("Lasu@123", scenario.requirements);
    if (weak.every((check) => check.met)) {
      failPassword(`${scenario.id} accepts Lasu@123`);
    }
  }
}

const pasteLabels = [
  "ID card photo",
  "Assignment",
  "Confidential document",
  "Generic question",
] as const;

function failPaste(message: string): never {
  throw new Error(`Paste scenarios: ${message}`);
}

function assertPaste(scenario: PasteDecisionScenario, seenIds: Set<string>) {
  if (scenario.type !== "paste-decision") {
    failPaste(`${scenario.id} is not a paste scenario`);
  }
  if (seenIds.has(scenario.id)) {
    failPaste(`duplicate id ${scenario.id}`);
  }
  seenIds.add(scenario.id);

  if (!scenario.title.trim() || !scenario.prompt.trim()) {
    failPaste(`${scenario.id} is missing a title or prompt`);
  }
  if (scenario.title !== "Should I paste this into an AI tool?") {
    failPaste(`${scenario.id} has an unexpected title`);
  }
  if (!modules.some((courseModule) => courseModule.id === scenario.moduleId)) {
    failPaste(`${scenario.id} uses an unknown module`);
  }
  if (scenario.cases.length !== 8) {
    failPaste(`${scenario.id} does not have 8 cards`);
  }

  const caseIds = new Set<string>();
  const labels = new Set<string>();
  let safeCount = 0;
  for (const item of scenario.cases) {
    if (caseIds.has(item.id) || seenIds.has(item.id)) {
      failPaste(`${scenario.id} repeats id ${item.id}`);
    }
    caseIds.add(item.id);
    if (!item.label.trim() || !item.context.trim() || !item.clipboardText.trim()) {
      failPaste(`${scenario.id} card ${item.id} is missing a label, context, or snippet`);
    }
    if (!item.feedback.trim()) {
      failPaste(`${scenario.id} card ${item.id} is missing an explanation`);
    }
    if (labels.has(item.label)) {
      failPaste(`${scenario.id} repeats the label ${item.label}`);
    }
    labels.add(item.label);
    if (item.pastingIsSafe) {
      safeCount += 1;
    }
  }

  for (const label of pasteLabels) {
    if (!labels.has(label)) {
      failPaste(`${scenario.id} is missing the ${label} card`);
    }
  }
  if (safeCount < 2 || safeCount > scenario.cases.length - 2) {
    failPaste(`${scenario.id} needs both safe and unsafe snippets`);
  }
}

function failChat(message: string): never {
  throw new Error(`Chat scenarios: ${message}`);
}

function assertChat(scenario: ChatSimScenario, seenIds: Set<string>) {
  if (scenario.type !== "chat-sim") {
    failChat(`${scenario.id} is not a chat scenario`);
  }
  if (seenIds.has(scenario.id)) {
    failChat(`duplicate id ${scenario.id}`);
  }
  seenIds.add(scenario.id);

  if (!scenario.title.trim() || !scenario.prompt.trim()) {
    failChat(`${scenario.id} is missing a title or prompt`);
  }
  if (!scenario.contactName.trim() || !scenario.channel.trim()) {
    failChat(`${scenario.id} is missing a contact or a channel`);
  }
  if (scenario.channel !== "WhatsApp") {
    failChat(`${scenario.id} is not a WhatsApp chat`);
  }
  if (!modules.some((courseModule) => courseModule.id === scenario.moduleId)) {
    failChat(`${scenario.id} uses an unknown module`);
  }
  if (scenario.steps.length < 4) {
    failChat(`${scenario.id} does not branch`);
  }

  const stepIds = new Set<string>();
  const lineIds = new Set<string>();
  const choiceIds = new Set<string>();
  let decisions = 0;
  let endings = 0;

  for (const step of scenario.steps) {
    if (stepIds.has(step.id) || seenIds.has(step.id)) {
      failChat(`${scenario.id} repeats id ${step.id}`);
    }
    stepIds.add(step.id);
    if (step.lines.length === 0) {
      failChat(`${scenario.id} step ${step.id} has no messages`);
    }
    if (!step.lines.some((line) => line.speaker === "contact")) {
      failChat(`${scenario.id} step ${step.id} has no message from the contact`);
    }

    for (const line of step.lines) {
      if (lineIds.has(line.id) || stepIds.has(line.id)) {
        failChat(`${scenario.id} repeats id ${line.id}`);
      }
      lineIds.add(line.id);
      if (!line.text.trim()) {
        failChat(`${scenario.id} line ${line.id} is empty`);
      }
      if (line.speaker !== "contact" && line.speaker !== "learner") {
        failChat(`${scenario.id} line ${line.id} has an unknown speaker`);
      }
    }

    if (step.choices.length === 0) {
      endings += 1;
      continue;
    }

    decisions += 1;
    if (step.choices.length < 2) {
      failChat(`${scenario.id} step ${step.id} needs more than one reply`);
    }
    if (!step.choices.some((choice) => choice.safe) || !step.choices.some((choice) => !choice.safe)) {
      failChat(`${scenario.id} step ${step.id} needs a safer reply and a risky reply`);
    }

    const replyText = new Set<string>();
    const feedback = new Set<string>();
    const nextIds = new Set<string>();
    for (const choice of step.choices) {
      if (choiceIds.has(choice.id) || stepIds.has(choice.id) || lineIds.has(choice.id)) {
        failChat(`${scenario.id} repeats id ${choice.id}`);
      }
      choiceIds.add(choice.id);
      if (!choice.text.trim() || !choice.feedback.trim()) {
        failChat(`${scenario.id} reply ${choice.id} is missing text or feedback`);
      }
      if (replyText.has(choice.text)) {
        failChat(`${scenario.id} step ${step.id} repeats a reply`);
      }
      replyText.add(choice.text);
      if (feedback.has(choice.feedback)) {
        failChat(`${scenario.id} step ${step.id} repeats an outcome`);
      }
      feedback.add(choice.feedback);
      const nextStep = scenario.steps.find((item) => item.id === choice.nextStepId);
      if (!choice.nextStepId || !nextStep) {
        failChat(`${scenario.id} reply ${choice.id} does not lead to a step`);
      }
      if (choice.nextStepId === step.id) {
        failChat(`${scenario.id} reply ${choice.id} loops on the same step`);
      }
      nextIds.add(choice.nextStepId ?? "");
    }
    if (nextIds.size < 2) {
      failChat(`${scenario.id} step ${step.id} does not branch`);
    }
  }

  const opening = scenario.steps[0];
  if (!opening || opening.choices.length === 0) {
    failChat(`${scenario.id} does not start with a reply`);
  }
  if (decisions < 3 || endings < 2) {
    failChat(`${scenario.id} needs several replies and more than one ending`);
  }

  assertChatPaths(scenario);
}

function assertChatPaths(scenario: ChatSimScenario) {
  const reachable = new Set<string>();
  const visiting = new Set<string>();

  function walk(step: ChatStep) {
    if (visiting.has(step.id)) {
      failChat(`${scenario.id} cycles at ${step.id}`);
    }
    if (reachable.has(step.id)) {
      return;
    }

    visiting.add(step.id);
    for (const choice of step.choices) {
      const next = scenario.steps.find((item) => item.id === choice.nextStepId);
      if (!next) {
        failChat(`${scenario.id} reply ${choice.id} does not lead to a step`);
      }
      walk(next);
    }
    visiting.delete(step.id);
    reachable.add(step.id);
  }

  const opening = scenario.steps[0];
  if (!opening) {
    failChat(`${scenario.id} has no opening`);
  }
  walk(opening);

  for (const step of scenario.steps) {
    if (!reachable.has(step.id)) {
      failChat(`${scenario.id} step ${step.id} is never reached`);
    }
  }

  const safeEnding = endingFor(scenario, true);
  const riskyEnding = endingFor(scenario, false);
  if (safeEnding.replies < 2 || riskyEnding.replies < 2) {
    failChat(`${scenario.id} ends before a second reply`);
  }
  if (safeEnding.endingId === riskyEnding.endingId) {
    failChat(`${scenario.id} uses one ending for both paths`);
  }
}

function endingFor(
  scenario: ChatSimScenario,
  preferSafe: boolean,
): { replies: number; endingId: string } {
  let step = scenario.steps[0];
  let replies = 0;
  const seen = new Set<string>();

  while (step && step.choices.length > 0) {
    if (seen.has(step.id)) {
      failChat(`${scenario.id} cycles at ${step.id}`);
    }
    seen.add(step.id);
    const choice = step.choices.find((item) => item.safe === preferSafe);
    if (!choice || !choice.nextStepId) {
      failChat(`${scenario.id} has a reply that does not continue`);
    }
    const next = scenario.steps.find((item) => item.id === choice.nextStepId);
    if (!next) {
      failChat(`${scenario.id} reply ${choice.id} does not lead to a step`);
    }
    replies += 1;
    step = next;
    if (replies > scenario.steps.length) {
      failChat(`${scenario.id} path is too long`);
    }
  }

  if (!step || step.choices.length > 0) {
    failChat(`${scenario.id} path has no ending`);
  }

  return { replies, endingId: step.id };
}

export function assertChatScenarios() {
  if (socialEngineeringScenarios.length !== 2) {
    failChat("the social engineering module does not have 2 scenarios");
  }

  const seenIds = new Set<string>([
    ...phishingScenarios.map((scenario) => scenario.id),
    ...passwordHygieneScenarios.map((scenario) => scenario.id),
    ...safeAiUsageScenarios.map((scenario) => scenario.id),
  ]);

  const [passwordChat, internshipChat] = socialEngineeringScenarios;
  if (!passwordChat || !internshipChat) {
    failChat("the social engineering module does not have 2 scenarios");
  }
  if (passwordChat.title !== "ICT asks for your portal password") {
    failChat(`${passwordChat.id} has an unexpected title`);
  }
  if (internshipChat.title !== "An internship offer asks you to pay") {
    failChat(`${internshipChat.id} has an unexpected title`);
  }

  for (const scenario of socialEngineeringScenarios) {
    if (scenario.moduleId !== "social-engineering") {
      failChat(`${scenario.id} is not in the social engineering module`);
    }
    assertChat(scenario, seenIds);
  }

  if (!chatMentions(passwordChat, "password")) {
    failChat(`${passwordChat.id} never asks for a password`);
  }
  if (!chatMentions(internshipChat, "bvn")) {
    failChat(`${internshipChat.id} never asks for a BVN`);
  }
}

const scamCardTitles = [
  "Bursary notice in the class group",
  "Note about the lab move",
  "Scholarship desk profile",
  "Department profile",
  "Voice note about a hospital bill",
  "Voice note about a departmental levy",
  "Picture of a fee receipt",
  "Voice note about buying bread",
] as const;

const scamCardKinds: Record<(typeof scamCardTitles)[number], ScamCardKind> = {
  "Bursary notice in the class group": "message",
  "Note about the lab move": "message",
  "Scholarship desk profile": "profile",
  "Department profile": "profile",
  "Voice note about a hospital bill": "voice-note",
  "Voice note about a departmental levy": "voice-note",
  "Picture of a fee receipt": "message",
  "Voice note about buying bread": "voice-note",
};

const scamCardVerdicts: Record<(typeof scamCardTitles)[number], ScamVerdict> = {
  "Bursary notice in the class group": "scam",
  "Note about the lab move": "genuine",
  "Scholarship desk profile": "scam",
  "Department profile": "genuine",
  "Voice note about a hospital bill": "scam",
  "Voice note about a departmental levy": "scam",
  "Picture of a fee receipt": "scam",
  "Voice note about buying bread": "genuine",
};

function failScam(message: string): never {
  throw new Error(`Scam cards: ${message}`);
}

function assertScam(scenario: ScamCardsScenario, seenIds: Set<string>) {
  if (scenario.type !== "scam-cards") {
    failScam(`${scenario.id} is not a scam-card scenario`);
  }
  if (seenIds.has(scenario.id)) {
    failScam(`duplicate id ${scenario.id}`);
  }
  seenIds.add(scenario.id);

  if (!scenario.title.trim() || !scenario.prompt.trim()) {
    failScam(`${scenario.id} is missing a title or prompt`);
  }
  if (scenario.title !== "Spot the AI-generated scam") {
    failScam(`${scenario.id} has an unexpected title`);
  }
  if (!modules.some((courseModule) => courseModule.id === scenario.moduleId)) {
    failScam(`${scenario.id} uses an unknown module`);
  }
  if (scenario.cards.length !== 8) {
    failScam(`${scenario.id} does not have 8 cards`);
  }

  const cardIds = new Set<string>();
  const titles = new Set<string>();
  const feedback = new Set<string>();
  const kindCounts = new Map<ScamCardKind, number>();
  let genuineCount = 0;

  for (const card of scenario.cards) {
    if (cardIds.has(card.id) || seenIds.has(card.id)) {
      failScam(`${scenario.id} repeats id ${card.id}`);
    }
    cardIds.add(card.id);
    if (!card.title.trim() || !card.body.trim()) {
      failScam(`${scenario.id} card ${card.id} is missing a title or a body`);
    }
    if (card.feedback.trim().length < 40) {
      failScam(`${scenario.id} card ${card.id} does not explain the tells`);
    }
    if (titles.has(card.title)) {
      failScam(`${scenario.id} repeats the title ${card.title}`);
    }
    titles.add(card.title);
    if (feedback.has(card.feedback)) {
      failScam(`${scenario.id} card ${card.id} repeats an explanation`);
    }
    feedback.add(card.feedback);
    kindCounts.set(card.kind, (kindCounts.get(card.kind) ?? 0) + 1);
    if (card.verdict === "genuine") {
      genuineCount += 1;
    }

    const knownTitle = scamCardTitles.find((title) => title === card.title);
    if (!knownTitle) {
      failScam(`${scenario.id} card ${card.id} has an unexpected title`);
    }
    if (card.kind !== scamCardKinds[knownTitle]) {
      failScam(`${scenario.id} card ${card.id} has an unexpected kind`);
    }
    if (card.verdict !== scamCardVerdicts[knownTitle]) {
      failScam(`${scenario.id} card ${card.id} has an unexpected verdict`);
    }
    if (card.kind === "voice-note" && !card.body.includes("\n\n")) {
      failScam(`${scenario.id} card ${card.id} is missing a transcript`);
    }
    if (card.kind === "profile" && !card.body.includes("Display name: ")) {
      failScam(`${scenario.id} card ${card.id} is missing a display name`);
    }
  }

  for (const title of scamCardTitles) {
    if (!titles.has(title)) {
      failScam(`${scenario.id} is missing the ${title} card`);
    }
  }
  for (const kind of ["message", "profile", "voice-note"] as const) {
    if ((kindCounts.get(kind) ?? 0) < 2) {
      failScam(`${scenario.id} needs more than one ${kind} card`);
    }
  }
  if (genuineCount < 2 || genuineCount > scenario.cards.length - 2) {
    failScam(`${scenario.id} needs both real and scam cards`);
  }
}

export function assertScamScenarios() {
  if (spotAiScamScenarios.length !== 1) {
    failScam("the spot an AI scam module does not have 1 scenario");
  }

  const seenIds = new Set<string>([
    ...phishingScenarios.map((scenario) => scenario.id),
    ...passwordHygieneScenarios.map((scenario) => scenario.id),
    ...safeAiUsageScenarios.map((scenario) => scenario.id),
    ...socialEngineeringScenarios.map((scenario) => scenario.id),
  ]);

  for (const scenario of spotAiScamScenarios) {
    if (scenario.moduleId !== "spot-ai-scam") {
      failScam(`${scenario.id} is not in the spot an AI scam module`);
    }
    assertScam(scenario, seenIds);
  }
}

function chatMentions(scenario: ChatSimScenario, needle: string): boolean {
  const text = scenario.steps
    .flatMap((step) => [
      ...step.lines.map((line) => line.text),
      ...step.choices.map((choice) => `${choice.text} ${choice.feedback}`),
    ])
    .join(" ")
    .toLowerCase();
  return text.includes(needle);
}

export function assertPasteScenarios() {
  if (safeAiUsageScenarios.length !== 1) {
    failPaste("the safe AI usage module does not have 1 scenario");
  }

  const seenIds = new Set<string>([
    ...phishingScenarios.map((scenario) => scenario.id),
    ...passwordHygieneScenarios.map((scenario) => scenario.id),
  ]);
  for (const scenario of safeAiUsageScenarios) {
    if (scenario.moduleId !== "safe-ai-usage") {
      failPaste(`${scenario.id} is not in the safe AI usage module`);
    }
    assertPaste(scenario, seenIds);
  }
}
