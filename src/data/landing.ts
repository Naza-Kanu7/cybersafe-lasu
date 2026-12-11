import type { HowItWorksStep, LandingAction } from "@/types/landing";

export const heroContent = {
  kicker: "Lagos State University",
  title: "CyberSafe LASU",
  pitch:
    "Self-paced cybersecurity training for Lagos State University students. Practise the habits that protect your accounts, your devices, and your personal information.",
  primaryAction: {
    href: "/modules",
    label: "Start Learning",
  },
  secondaryAction: {
    href: "/modules",
    label: "Continue as Guest",
  },
} as const satisfies {
  kicker: string;
  title: string;
  pitch: string;
  primaryAction: LandingAction;
  secondaryAction: LandingAction;
};

export const learningSection = {
  title: "What you'll learn",
  intro:
    "Five modules on phishing, passwords, safe use of AI, social engineering, and spotting AI scams.",
} as const;

export const howItWorksSection = {
  title: "How it works",
  intro: "Three steps, at your own pace. You can pause and come back later.",
  steps: [
    {
      title: "Consent and pre-assessment",
      description:
        "Read how your answers are used, give consent, then take a short quiz on what you already know.",
    },
    {
      title: "Work through the modules",
      description:
        "Each module has three short lessons, a quiz, and a scenario you complete on your own.",
    },
    {
      title: "Post-assessment and survey",
      description:
        "Take the quiz again, then rate how easy the training was to use.",
    },
  ],
} as const satisfies {
  title: string;
  intro: string;
  steps: readonly HowItWorksStep[];
};
