import type { QuizAnswer } from "@/types/assessment";
import type { Option } from "@/types/question";

/** Fields the runner needs. Practice and assessment questions both satisfy this. */
export type QuizRunnerQuestion = {
  id: string;
  prompt: string;
  options: readonly Option[];
  correctOptionId: string;
  explanation: string;
};

export type MissedQuestion = {
  questionId: string;
  prompt: string;
  selectedText: string;
  correctText: string;
  explanation: string;
};

export type QuizRunResult = {
  answers: readonly QuizAnswer[];
  correctCount: number;
  questionCount: number;
  /** Whole-number percentage from 0 to 100. */
  percentage: number;
  missed: readonly MissedQuestion[];
};

/** Practice quizzes treat this score as a pass on the results screen. */
export const QUIZ_PASS_PERCENTAGE = 70;

export function quizPercentage(correctCount: number, questionCount: number): number {
  if (questionCount <= 0) {
    return 0;
  }

  return Math.round((correctCount / questionCount) * 100);
}

function optionText(options: readonly Option[], optionId: string): string {
  return options.find((option) => option.id === optionId)?.text ?? "Unknown answer";
}

/** Score a finished run. Every question must already have a selected option. */
export function gradeQuiz(
  questions: readonly QuizRunnerQuestion[],
  selectedOptionIds: Readonly<Record<string, string>>,
): QuizRunResult {
  const answers: QuizAnswer[] = questions.map((question) => {
    const selectedOptionId = selectedOptionIds[question.id];
    const knownOption = question.options.some((option) => option.id === selectedOptionId);
    if (!selectedOptionId || !knownOption) {
      throw new Error("Every question needs an answer before the quiz can be scored.");
    }

    return {
      questionId: question.id,
      selectedOptionId,
      correct: selectedOptionId === question.correctOptionId,
    };
  });

  const correctCount = answers.filter((answer) => answer.correct).length;
  const missed: MissedQuestion[] = [];

  for (const question of questions) {
    const answer = answers.find((item) => item.questionId === question.id);
    if (!answer || answer.correct) {
      continue;
    }

    missed.push({
      questionId: question.id,
      prompt: question.prompt,
      selectedText: optionText(question.options, answer.selectedOptionId),
      correctText: optionText(question.options, question.correctOptionId),
      explanation: question.explanation,
    });
  }

  return {
    answers,
    correctCount,
    questionCount: questions.length,
    percentage: quizPercentage(correctCount, questions.length),
    missed,
  };
}
