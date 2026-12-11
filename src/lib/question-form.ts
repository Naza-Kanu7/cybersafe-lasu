import { z } from "zod";
import { questionDraftIssues, type QuestionDraft } from "@/lib/admin-questions";
import type { Question } from "@/types/question";

export type QuestionFormValues = {
  type: string;
  moduleId: string;
  difficulty: string;
  prompt: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOptionId: string;
  explanation: string;
  stemId: string;
};

type QuestionFormContext = {
  moduleIds: readonly string[];
  questions: readonly Question[];
  editingId: string | null;
};

export function emptyQuestionFormValues(moduleId: string): QuestionFormValues {
  return {
    type: "practice",
    moduleId,
    difficulty: "easy",
    prompt: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctOptionId: "a",
    explanation: "",
    stemId: "",
  };
}

function optionText(question: Question, id: string): string {
  return question.options.find((option) => option.id === id)?.text ?? "";
}

export function questionToFormValues(question: Question): QuestionFormValues {
  return {
    type: question.type,
    moduleId: question.moduleId,
    difficulty: question.difficulty,
    prompt: question.prompt,
    optionA: optionText(question, "a"),
    optionB: optionText(question, "b"),
    optionC: optionText(question, "c"),
    optionD: optionText(question, "d"),
    correctOptionId: question.correctOptionId,
    explanation: question.explanation,
    stemId: question.type === "practice" ? "" : question.stemId,
  };
}

export function createQuestionFormSchema(context: QuestionFormContext) {
  return z
    .object({
      type: z.string(),
      moduleId: z.string(),
      difficulty: z.string(),
      prompt: z.string(),
      optionA: z.string(),
      optionB: z.string(),
      optionC: z.string(),
      optionD: z.string(),
      correctOptionId: z.string(),
      explanation: z.string(),
      stemId: z.string(),
    })
    .superRefine((value, ctx) => {
      const issues = questionDraftIssues(
        {
          type: value.type,
          moduleId: value.moduleId,
          difficulty: value.difficulty,
          prompt: value.prompt,
          options: [value.optionA, value.optionB, value.optionC, value.optionD],
          correctOptionId: value.correctOptionId,
          explanation: value.explanation,
          stemId: value.stemId,
        },
        context,
      );

      for (const issue of issues) {
        ctx.addIssue({ code: "custom", message: issue.message, path: [issue.path] });
      }
    });
}

export function toQuestionDraft(values: QuestionFormValues, context: QuestionFormContext): QuestionDraft {
  const issues = questionDraftIssues(
    {
      type: values.type,
      moduleId: values.moduleId,
      difficulty: values.difficulty,
      prompt: values.prompt,
      options: [values.optionA, values.optionB, values.optionC, values.optionD],
      correctOptionId: values.correctOptionId,
      explanation: values.explanation,
      stemId: values.stemId,
    },
    context,
  );
  if (issues.length > 0) {
    throw new Error(issues[0]?.message ?? "Check the question and try again.");
  }

  if (
    values.type !== "practice" &&
    values.type !== "pre" &&
    values.type !== "post"
  ) {
    throw new Error("Choose practice, pre-assessment, or post-assessment.");
  }
  if (values.difficulty !== "easy" && values.difficulty !== "medium" && values.difficulty !== "hard") {
    throw new Error("Choose easy, medium, or hard.");
  }
  if (
    values.correctOptionId !== "a" &&
    values.correctOptionId !== "b" &&
    values.correctOptionId !== "c" &&
    values.correctOptionId !== "d"
  ) {
    throw new Error("Mark the correct option.");
  }

  return {
    type: values.type,
    moduleId: values.moduleId,
    difficulty: values.difficulty,
    prompt: values.prompt,
    options: [values.optionA, values.optionB, values.optionC, values.optionD],
    correctOptionId: values.correctOptionId,
    explanation: values.explanation,
    stemId: values.stemId,
  };
}
