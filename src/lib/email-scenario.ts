import type { EmailSimulatorScenario, EmailVerdict } from "@/types/scenario";

export const SENDER_FLAG_ID = "sender";

export type EmailFlagOutcome = "found" | "missed" | "false-alarm" | "clear";

export type EmailFlagKind = "sender" | "wording" | "link" | "attachment";

export type EmailFlag = {
  id: string;
  kind: EmailFlagKind;
  label: string;
  detail: string;
  suspicious: boolean;
  explanation: string;
};

export type EmailFlagReview = EmailFlag & {
  selected: boolean;
  outcome: EmailFlagOutcome;
};

export type EmailAttemptReview = {
  choice: EmailVerdict;
  correct: boolean;
  flags: readonly EmailFlagReview[];
};

export function emailFlags(scenario: EmailSimulatorScenario): readonly EmailFlag[] {
  const { message } = scenario;

  return [
    {
      id: SENDER_FLAG_ID,
      kind: "sender",
      label: "Sender address",
      detail: message.fromAddress,
      suspicious: message.senderSuspicious,
      explanation: message.senderExplanation,
    },
    ...message.wordings.map((wording) => ({
      id: wording.id,
      kind: "wording" as const,
      label: "Wording",
      detail: wording.text,
      suspicious: wording.suspicious,
      explanation: wording.explanation,
    })),
    ...message.links.map((link) => ({
      id: link.id,
      kind: "link" as const,
      label: "Link",
      detail: link.url,
      suspicious: link.suspicious,
      explanation: link.explanation,
    })),
    ...message.attachments.map((attachment) => ({
      id: attachment.id,
      kind: "attachment" as const,
      label: "Attachment",
      detail: attachment.fileName,
      suspicious: attachment.suspicious,
      explanation: attachment.explanation,
    })),
  ];
}

export function reviewEmailAttempt(
  scenario: EmailSimulatorScenario,
  selectedIds: readonly string[],
  choice: EmailVerdict,
): EmailAttemptReview {
  const selected = new Set(selectedIds);
  const flags = emailFlags(scenario).map((flag) => {
    const marked = selected.has(flag.id);
    const outcome: EmailFlagOutcome = flag.suspicious
      ? marked
        ? "found"
        : "missed"
      : marked
        ? "false-alarm"
        : "clear";

    return { ...flag, selected: marked, outcome };
  });

  return {
    choice,
    correct: (choice === "phishing") === scenario.phishing,
    flags,
  };
}

export function outcomeLabel(outcome: EmailFlagOutcome): string | null {
  switch (outcome) {
    case "found":
      return "Found";
    case "missed":
      return "Missed";
    case "false-alarm":
      return "Not a red flag";
    case "clear":
      return null;
  }
}
