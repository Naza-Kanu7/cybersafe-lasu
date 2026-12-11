import type { PasswordBuilderScenario } from "@/types/scenario";

export const passwordHygieneScenarios = [
  {
    id: "password-hygiene-build-passphrase",
    moduleId: "password-hygiene",
    type: "password-builder",
    title: "Build a passphrase",
    prompt:
      "Create a passphrase for one student account. Make it at least four words, and leave out your name, LASU, and patterns such as qwerty or 123456.",
    requirements: [
      { type: "min-length", length: 16, label: "At least 16 characters" },
      { type: "min-words", count: 4, label: "At least 4 words" },
      {
        type: "excludes",
        fragments: ["lasu", "password", "qwerty", "123456", "iloveyou", "letmein"],
        label: "Leaves out lasu, password, qwerty, 123456, iloveyou, and letmein",
      },
    ],
    successFeedback:
      "These checks are met. Use the passphrase on one account, and keep it in a password manager or a notebook at home.",
    tips: [
      {
        id: "length",
        title: "Length",
        body: "Use four or more unrelated words. A long passphrase is harder to guess than a short password with a symbol, a name, and a year.",
      },
      {
        id: "reuse",
        title: "Reuse",
        body: "Give email, your bank, and the student portal different passphrases. Email comes first, because resets for the others arrive there.",
      },
      {
        id: "2fa",
        title: "Two-factor check",
        body: "Turn on a second check where the service offers it. Prefer an authenticator app to a code by SMS, and keep one-time codes to yourself.",
      },
    ],
  },
] as const satisfies readonly PasswordBuilderScenario[];
