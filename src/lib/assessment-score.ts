import type { ModuleScore, QuizAnswer } from "@/types/assessment";

/**
 * Group a finished assessment by module, in question order.
 * Every question must already have an answer.
 */
export function moduleScoresForAttempt(
  questions: readonly { id: string; moduleId: string }[],
  answers: readonly QuizAnswer[],
): readonly ModuleScore[] {
  const answerByQuestion = new Map(answers.map((answer) => [answer.questionId, answer]));
  const order: string[] = [];
  const buckets = new Map<string, { correctCount: number; questionCount: number }>();

  for (const question of questions) {
    const answer = answerByQuestion.get(question.id);
    if (!answer) {
      throw new Error("Every assessment question needs an answer.");
    }

    let bucket = buckets.get(question.moduleId);
    if (!bucket) {
      bucket = { correctCount: 0, questionCount: 0 };
      buckets.set(question.moduleId, bucket);
      order.push(question.moduleId);
    }

    bucket.questionCount += 1;
    if (answer.correct) {
      bucket.correctCount += 1;
    }
  }

  return order.map((moduleId) => {
    const bucket = buckets.get(moduleId);
    if (!bucket) {
      throw new Error("Missing module score.");
    }

    return {
      moduleId,
      correctCount: bucket.correctCount,
      questionCount: bucket.questionCount,
    };
  });
}
