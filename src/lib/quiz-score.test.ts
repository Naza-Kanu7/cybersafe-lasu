import { describe, expect, it } from "vitest";
import { gradeQuiz, quizPercentage, type QuizRunnerQuestion } from "@/lib/quiz-score";

const questions = [
  {
    id: "q1",
    prompt: "Which link is safe to open?",
    options: [
      { id: "a", text: "The button in the text" },
      { id: "b", text: "A session you started yourself" },
    ],
    correctOptionId: "b",
    explanation: "Start the session yourself.",
  },
  {
    id: "q2",
    prompt: "What should stay private?",
    options: [
      { id: "a", text: "A one-time code" },
      { id: "b", text: "The public course title" },
    ],
    correctOptionId: "a",
    explanation: "A one-time code is the key for those minutes.",
  },
  {
    id: "q3",
    prompt: "Where do you check a sender?",
    options: [
      { id: "a", text: "The display name only" },
      { id: "b", text: "The full address" },
    ],
    correctOptionId: "b",
    explanation: "Read the full address.",
  },
] as const satisfies readonly QuizRunnerQuestion[];

describe("quizPercentage", () => {
  it("rounds to the nearest whole percentage", () => {
    expect(quizPercentage(1, 3)).toBe(33);
    expect(quizPercentage(2, 3)).toBe(67);
    expect(quizPercentage(1, 6)).toBe(17);
    expect(quizPercentage(5, 6)).toBe(83);
    expect(quizPercentage(1, 2)).toBe(50);
  });

  it("returns 0 when there is nothing to score", () => {
    expect(quizPercentage(0, 4)).toBe(0);
    expect(quizPercentage(0, 0)).toBe(0);
    expect(quizPercentage(3, -1)).toBe(0);
  });

  it("returns 100 when every answer is correct", () => {
    expect(quizPercentage(4, 4)).toBe(100);
  });
});

describe("gradeQuiz", () => {
  it("scores a perfect run and lists nothing to review", () => {
    const result = gradeQuiz(questions, { q1: "b", q2: "a", q3: "b" });

    expect(result.correctCount).toBe(3);
    expect(result.questionCount).toBe(3);
    expect(result.percentage).toBe(100);
    expect(result.missed).toEqual([]);
    expect(result.answers).toEqual([
      { questionId: "q1", selectedOptionId: "b", correct: true },
      { questionId: "q2", selectedOptionId: "a", correct: true },
      { questionId: "q3", selectedOptionId: "b", correct: true },
    ]);
  });

  it("counts misses and keeps the selected and correct wording", () => {
    const result = gradeQuiz(questions, { q1: "a", q2: "a", q3: "a" });

    expect(result.correctCount).toBe(1);
    expect(result.percentage).toBe(33);
    expect(result.missed).toEqual([
      {
        questionId: "q1",
        prompt: "Which link is safe to open?",
        selectedText: "The button in the text",
        correctText: "A session you started yourself",
        explanation: "Start the session yourself.",
      },
      {
        questionId: "q3",
        prompt: "Where do you check a sender?",
        selectedText: "The display name only",
        correctText: "The full address",
        explanation: "Read the full address.",
      },
    ]);
  });

  it("scores an empty quiz as zero", () => {
    expect(gradeQuiz([], {})).toEqual({
      answers: [],
      correctCount: 0,
      questionCount: 0,
      percentage: 0,
      missed: [],
    });
  });

  it("refuses to score a question that has no answer", () => {
    expect(() => gradeQuiz(questions, { q1: "b", q2: "a" })).toThrow(
      "Every question needs an answer before the quiz can be scored.",
    );
  });

  it("refuses an option that is not on the question", () => {
    expect(() => gradeQuiz(questions, { q1: "b", q2: "z", q3: "b" })).toThrow(
      "Every question needs an answer before the quiz can be scored.",
    );
  });
});
