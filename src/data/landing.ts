import type { HowItWorksStep, LandingAction } from "@/types/landing";

export const landingAnchors = {
  learn: "what-youll-learn",
  how: "how-it-works",
} as const;

export const heroContent = {
  kicker: "Lagos State University",
  title: "Practise the habits that protect your accounts",
  pitch:
    "CyberSafe LASU is self-paced cybersecurity training for students. Short lessons, a quiz, and a scenario on phishing, passwords, safe use of AI, and scams.",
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

/** Decorative lesson screen in the hero. Not live progress. */
export const heroPreview = {
  moduleLabel: "Module 1",
  moduleTitle: "Phishing",
  lessonTitle: "Fake school-fees links",
  lessonMeta: "4 min",
  body: "A fees message can look official and still send you to the wrong page.",
  points: ["Check who sent it before you tap", "Read the address, not just the button"],
  progressLabel: "This module",
  progressValue: "Lesson 1 of 3",
  action: "Mark complete",
} as const;

export const trustStrip = {
  note: "Made for Lagos State University students. Guest progress stays in this browser until you register or log in.",
  items: [
    {
      id: "modules",
      label: "Modules",
      hint: "Phishing, passwords, AI, and social engineering",
    },
    {
      id: "lessons",
      label: "Short lessons",
      hint: "A few minutes each, on a phone or a laptop",
    },
    {
      id: "scenarios",
      label: "Practice scenarios",
      hint: "Decide what you would do, then see the result",
    },
    {
      id: "checks",
      label: "Knowledge checks",
      hint: "A quiz before the course and one after",
    },
  ],
} as const;

/** Pre-assessment and post-assessment. Not counted from lesson content. */
export const knowledgeCheckCount = 2;

export const learningSection = {
  kicker: "The course",
  title: "What you'll learn",
  intro:
    "Phishing, passwords, safe use of AI, social engineering, and spotting AI scams.",
  emptyTitle: "No modules are available yet",
  emptyBody: "They will show here when the course content is added.",
} as const;

export const howItWorksSection = {
  kicker: "The path",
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
  kicker: string;
  title: string;
  intro: string;
  steps: readonly HowItWorksStep[];
};

export const closingCta = {
  title: "Start when you are ready",
  body: "Open the modules and learn at your own pace, or create an account so this browser's progress is saved with your name.",
  primaryAction: {
    href: "/modules",
    label: "Start Learning",
  },
  secondaryAction: {
    href: "/register",
    label: "Create an account",
  },
} as const satisfies {
  title: string;
  body: string;
  primaryAction: LandingAction;
  secondaryAction: LandingAction;
};
