import { passwordHygienePracticeQuestions } from "@/data/questions/password-hygiene";
import { phishingPracticeQuestions } from "@/data/questions/phishing";
import { safeAiUsagePracticeQuestions } from "@/data/questions/safe-ai-usage";
import { socialEngineeringPracticeQuestions } from "@/data/questions/social-engineering";
import { spotAiScamPracticeQuestions } from "@/data/questions/spot-ai-scam";
import { assertQuestionBank } from "@/data/questions/check";

assertQuestionBank();

export const practiceQuestionsByModule = {
  phishing: phishingPracticeQuestions,
  "password-hygiene": passwordHygienePracticeQuestions,
  "safe-ai-usage": safeAiUsagePracticeQuestions,
  "social-engineering": socialEngineeringPracticeQuestions,
  "spot-ai-scam": spotAiScamPracticeQuestions,
} as const;

export const practiceQuestions = [
  ...phishingPracticeQuestions,
  ...passwordHygienePracticeQuestions,
  ...safeAiUsagePracticeQuestions,
  ...socialEngineeringPracticeQuestions,
  ...spotAiScamPracticeQuestions,
] as const;

export { assertQuestionBank } from "@/data/questions/check";
export { postAssessmentQuestions } from "@/data/questions/post-assessment";
export { preAssessmentQuestions } from "@/data/questions/pre-assessment";
export { assessmentStems } from "@/data/questions/stems";
export {
  passwordHygienePracticeQuestions,
  phishingPracticeQuestions,
  safeAiUsagePracticeQuestions,
  socialEngineeringPracticeQuestions,
  spotAiScamPracticeQuestions,
};
