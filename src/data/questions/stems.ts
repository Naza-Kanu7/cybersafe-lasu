import { passwordHygieneModule } from "@/data/password-hygiene";
import { phishingModule } from "@/data/phishing";
import { safeAiUsageModule } from "@/data/safe-ai-usage";
import { socialEngineeringModule } from "@/data/social-engineering";
import { spotAiScamModule } from "@/data/spot-ai-scam";
import type { QuestionDifficulty } from "@/types/question";

export type AssessmentStem = {
  stemId: string;
  moduleId: string;
  difficulty: QuestionDifficulty;
};

/**
 * One entry per pre/post pair, in course order.
 * Each module contributes one easy item and one medium item.
 */
export const assessmentStems = {
  phishingLookalike: {
    stemId: "phishing-lookalike-address",
    moduleId: phishingModule.id,
    difficulty: "easy",
  },
  phishingAwardFee: {
    stemId: "phishing-award-fee",
    moduleId: phishingModule.id,
    difficulty: "medium",
  },
  passwordReuse: {
    stemId: "password-reuse",
    moduleId: passwordHygieneModule.id,
    difficulty: "easy",
  },
  passwordOtp: {
    stemId: "password-otp",
    moduleId: passwordHygieneModule.id,
    difficulty: "medium",
  },
  safeAiPaste: {
    stemId: "safe-ai-paste-address",
    moduleId: safeAiUsageModule.id,
    difficulty: "easy",
  },
  safeAiFakeLogin: {
    stemId: "safe-ai-fake-login",
    moduleId: safeAiUsageModule.id,
    difficulty: "medium",
  },
  socialPersonalAccount: {
    stemId: "social-personal-account",
    moduleId: socialEngineeringModule.id,
    difficulty: "easy",
  },
  socialFakeIct: {
    stemId: "social-fake-ict",
    moduleId: socialEngineeringModule.id,
    difficulty: "medium",
  },
  spotPolishedNotice: {
    stemId: "spot-polished-notice",
    moduleId: spotAiScamModule.id,
    difficulty: "easy",
  },
  spotClonedVoice: {
    stemId: "spot-cloned-voice",
    moduleId: spotAiScamModule.id,
    difficulty: "medium",
  },
} as const satisfies Record<string, AssessmentStem>;
