import { modules } from "@/data/modules";
import { passwordHygienePracticeQuestions } from "@/data/questions/password-hygiene";
import { phishingPracticeQuestions } from "@/data/questions/phishing";
import { postAssessmentQuestions } from "@/data/questions/post-assessment";
import { preAssessmentQuestions } from "@/data/questions/pre-assessment";
import { safeAiUsagePracticeQuestions } from "@/data/questions/safe-ai-usage";
import { socialEngineeringPracticeQuestions } from "@/data/questions/social-engineering";
import { spotAiScamPracticeQuestions } from "@/data/questions/spot-ai-scam";
import { assessmentStems } from "@/data/questions/stems";
import type { AssessmentQuestion, Question } from "@/types/question";

const practiceByModule = {
  phishing: phishingPracticeQuestions,
  "password-hygiene": passwordHygienePracticeQuestions,
  "safe-ai-usage": safeAiUsagePracticeQuestions,
  "social-engineering": socialEngineeringPracticeQuestions,
  "spot-ai-scam": spotAiScamPracticeQuestions,
} as const;

const optionIds = ["a", "b", "c", "d"];

function fail(message: string): never {
  throw new Error(`Question bank: ${message}`);
}

function assertShape(question: Question, seenIds: Set<string>) {
  if (seenIds.has(question.id)) {
    fail(`duplicate id ${question.id}`);
  }
  seenIds.add(question.id);

  if (!question.prompt.trim()) {
    fail(`${question.id} has an empty prompt`);
  }
  if (!question.explanation.trim()) {
    fail(`${question.id} has an empty explanation`);
  }
  if (question.options.length !== 4) {
    fail(`${question.id} does not have 4 options`);
  }

  const ids = question.options.map((option) => option.id);
  if (ids.join() !== optionIds.join()) {
    fail(`${question.id} options must use ids a, b, c, and d`);
  }
  if (question.options.some((option) => !option.text.trim())) {
    fail(`${question.id} has an empty option`);
  }

  const texts = new Set(question.options.map((option) => option.text.trim()));
  if (texts.size !== 4) {
    fail(`${question.id} repeats an option`);
  }
  if (!ids.includes(question.correctOptionId)) {
    fail(`${question.id} correct option does not match an option id`);
  }
}

function countBy<T extends string>(values: readonly T[]) {
  const counts = new Map<T, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

function assertPractice() {
  const moduleIds = modules.map((courseModule) => courseModule.id);
  if (moduleIds.join() !== Object.keys(practiceByModule).join()) {
    fail("practice sets are not in course order");
  }

  for (const courseModule of modules) {
    const questions = practiceByModule[courseModule.id];
    if (questions.length !== 10) {
      fail(`${courseModule.id} does not have 10 practice questions`);
    }

    questions.forEach((question, index) => {
      const number = String(index + 1).padStart(2, "0");
      if (question.id !== `${courseModule.id}-practice-${number}`) {
        fail(`${question.id} is not the expected practice id`);
      }
      if (question.type !== "practice" || question.moduleId !== courseModule.id) {
        fail(`${question.id} is not tagged as practice for ${courseModule.id}`);
      }
      if ("stemId" in question) {
        fail(`${question.id} should not have a stem id`);
      }
    });

    const difficulties = countBy(questions.map((question) => question.difficulty));
    if (difficulties.get("easy") !== 3 || difficulties.get("medium") !== 4 || difficulties.get("hard") !== 3) {
      fail(`${courseModule.id} practice difficulties must be 3 easy, 4 medium, and 3 hard`);
    }
  }
}

function optionText(question: AssessmentQuestion) {
  return question.options.map((option) => option.text.trim()).join("\n");
}

function assertAssessments() {
  const stems = Object.values(assessmentStems);
  if (stems.length !== 10) {
    fail("expected 10 assessment stems");
  }

  const stemIds = stems.map((stem) => stem.stemId);
  if (new Set(stemIds).size !== 10) {
    fail("assessment stem ids must be unique");
  }

  for (const [phase, questions] of [
    ["pre", preAssessmentQuestions],
    ["post", postAssessmentQuestions],
  ] as const) {
    if (questions.length !== 10) {
      fail(`${phase}-assessment does not have 10 questions`);
    }

    questions.forEach((question, index) => {
      const stem = stems[index];
      if (!stem) {
        fail(`${phase}-assessment has an extra question`);
      }
      if (
        question.stemId !== stem.stemId ||
        question.moduleId !== stem.moduleId ||
        question.difficulty !== stem.difficulty ||
        question.type !== phase ||
        question.id !== `${phase}-${stem.stemId}`
      ) {
        fail(`${question.id} does not match stem ${stem.stemId}`);
      }
    });

    const perModule = countBy(questions.map((question) => question.moduleId));
    for (const courseModule of modules) {
      if (perModule.get(courseModule.id) !== 2) {
        fail(`${phase}-assessment must have 2 questions for ${courseModule.id}`);
      }
    }
  }

  preAssessmentQuestions.forEach((pre, index) => {
    const post = postAssessmentQuestions[index];
    if (!post) {
      fail(`missing post copy for ${pre.stemId}`);
    }
    if (pre.prompt.trim() === post.prompt.trim()) {
      fail(`${pre.stemId} uses the same prompt on the pre-test and the post-test`);
    }
    if (optionText(pre) === optionText(post)) {
      fail(`${pre.stemId} uses the same options on the pre-test and the post-test`);
    }
  });
}

/** Throws if the practice quizzes or the two assessments break the bank rules. */
export function assertQuestionBank() {
  const seenIds = new Set<string>();
  const all = [
    ...Object.values(practiceByModule).flat(),
    ...preAssessmentQuestions,
    ...postAssessmentQuestions,
  ];

  for (const question of all) {
    assertShape(question, seenIds);
  }

  assertPractice();
  assertAssessments();
}
