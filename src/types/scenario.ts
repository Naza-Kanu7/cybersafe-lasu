type ScenarioBase = {
  id: string;
  moduleId: string;
  title: string;
  /** What the learner is asked to do. */
  prompt: string;
};

export type EmailVerdict = "safe" | "phishing";

export type EmailBodySegment =
  | { type: "text"; text: string }
  | { type: "wording"; wordingId: string }
  | { type: "link"; linkId: string };

export type EmailLink = {
  id: string;
  /** Visible link text. */
  label: string;
  /** Address the link actually opens. It is shown, and the link is not followed. */
  url: string;
  /** True when this link is a red flag. */
  suspicious: boolean;
  explanation: string;
};

/** A phrase in the body the student can mark. */
export type EmailWording = {
  id: string;
  text: string;
  /** True when this phrase is a red flag. */
  suspicious: boolean;
  explanation: string;
};

export type EmailAttachment = {
  id: string;
  fileName: string;
  /** True when this file is a red flag. */
  suspicious: boolean;
  explanation: string;
};

export type EmailMessage = {
  fromName: string;
  fromAddress: string;
  /** True when the address is a red flag. The display name is not the signal. */
  senderSuspicious: boolean;
  senderExplanation: string;
  subject: string;
  /** Shown in the message header, for example "Today, 9:14". */
  displayTime: string;
  segments: readonly EmailBodySegment[];
  links: readonly EmailLink[];
  wordings: readonly EmailWording[];
  attachments: readonly EmailAttachment[];
};

export type EmailSimulatorScenario = ScenarioBase & {
  type: "email-simulator";
  message: EmailMessage;
  /** True when the message as a whole is a phishing attempt. */
  phishing: boolean;
  /** Shown after the student chooses Safe or Phishing. */
  verdictExplanation: string;
};

export type PasswordRequirement =
  | { type: "min-length"; length: number; label: string }
  | {
      type: "min-words";
      /** Words are separated by spaces. A word needs at least two letters. */
      count: number;
      label: string;
    }
  | { type: "uppercase"; label: string }
  | { type: "lowercase"; label: string }
  | { type: "digit"; label: string }
  | { type: "symbol"; label: string }
  | {
      type: "excludes";
      /**
       * Substrings the password must not contain.
       * Compared without regard to letter case.
       */
      fragments: readonly string[];
      label: string;
    };

export type PasswordTip = {
  id: string;
  title: string;
  body: string;
};

export type PasswordBuilderScenario = ScenarioBase & {
  type: "password-builder";
  requirements: readonly PasswordRequirement[];
  /** Shown when every requirement is met. */
  successFeedback: string;
  /** Advice shown with the builder. Length, reuse, and a second sign-in check. */
  tips: readonly PasswordTip[];
};

export type PasteCase = {
  id: string;
  /** Short name of the snippet, shown on the card. */
  label: string;
  /** Where the paste would go, and why the student is about to paste it. */
  context: string;
  /**
   * What the student is about to paste.
   * A photo or a document is written out in words, so the page stays light.
   */
  clipboardText: string;
  /** True when pasting is the safer action. */
  pastingIsSafe: boolean;
  feedback: string;
};

export type PasteDecisionScenario = ScenarioBase & {
  type: "paste-decision";
  cases: readonly PasteCase[];
};

export type ChatSpeaker = "contact" | "learner";

export type ChatLine = {
  id: string;
  speaker: ChatSpeaker;
  text: string;
};

export type ChatChoice = {
  id: string;
  text: string;
  /** True when this reply is the safer action. */
  safe: boolean;
  feedback: string;
  /**
   * Step that opens after this reply.
   * Omitted when the reply ends the chat.
   */
  nextStepId?: string;
};

export type ChatStep = {
  id: string;
  /**
   * Lines shown when this step opens.
   * The first step starts the chat.
   */
  lines: readonly ChatLine[];
  /** Replies the learner can send. Empty when this step is an ending. */
  choices: readonly ChatChoice[];
};

export type ChatSimScenario = ScenarioBase & {
  type: "chat-sim";
  contactName: string;
  /** Where the conversation happens, for example "WhatsApp". */
  channel: string;
  steps: readonly ChatStep[];
};

export type ScamVerdict = "scam" | "genuine";

/** What the card is showing. */
export type ScamCardKind = "message" | "profile" | "voice-note";

export type ScamCard = {
  id: string;
  kind: ScamCardKind;
  title: string;
  /**
   * The message, the profile text, or the voice-note transcript.
   * A picture is written out in words, so the page stays light.
   */
  body: string;
  verdict: ScamVerdict;
  /** The tells, shown after the student chooses Real or Scam. */
  feedback: string;
};

export type ScamCardsScenario = ScenarioBase & {
  type: "scam-cards";
  cards: readonly ScamCard[];
};

export type Scenario =
  | EmailSimulatorScenario
  | PasswordBuilderScenario
  | PasteDecisionScenario
  | ChatSimScenario
  | ScamCardsScenario;
