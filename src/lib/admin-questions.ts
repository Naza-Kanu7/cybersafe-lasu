import { modules } from "@/data/modules";
import {
  postAssessmentQuestions,
  practiceQuestions,
  preAssessmentQuestions,
} from "@/data/questions";
import type { Question, QuestionDifficulty, QuestionType } from "@/types/question";

export const questionLimits = {
  prompt: 800,
  option: 400,
  explanation: 800,
  stem: 60,
} as const;

export const questionFieldErrors = {
  type: "Choose practice, pre-assessment, or post-assessment.",
  module: "Choose a module.",
  difficulty: "Choose easy, medium, or hard.",
  prompt: "Enter the question.",
  promptLong: `The question must be ${questionLimits.prompt} characters or fewer.`,
  option: "Enter this option.",
  optionLong: `Each option must be ${questionLimits.option} characters or fewer.`,
  optionDuplicate: "Each option needs different wording.",
  correct: "Mark the correct option.",
  explanation: "Enter the explanation shown after the answer.",
  explanationLong: `The explanation must be ${questionLimits.explanation} characters or fewer.`,
  stem: "Enter a stem id for a pre or post question.",
  stemShape: "Use lowercase letters, numbers, and hyphens, at least 3 characters.",
  stemLong: `The stem id must be ${questionLimits.stem} characters or fewer.`,
  stemTaken: "Another question of this type already uses that stem id.",
  missing: "That question is no longer in the list.",
} as const;

export const optionIds = ["a", "b", "c", "d"] as const;

export type OptionId = (typeof optionIds)[number];

/** Fields the admin form collects. The service assigns the question id. */
export type QuestionDraft = {
  type: QuestionType;
  moduleId: string;
  difficulty: QuestionDifficulty;
  prompt: string;
  options: readonly [string, string, string, string];
  correctOptionId: OptionId;
  explanation: string;
  /** Required for pre and post. Ignored for practice. */
  stemId: string;
};

export type DraftIssuePath =
  | "type"
  | "moduleId"
  | "difficulty"
  | "prompt"
  | "optionA"
  | "optionB"
  | "optionC"
  | "optionD"
  | "correctOptionId"
  | "explanation"
  | "stemId";

export type DraftIssue = {
  path: DraftIssuePath;
  message: string;
};

const optionFields: readonly DraftIssuePath[] = ["optionA", "optionB", "optionC", "optionD"];

const stemPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const adminModuleIds: readonly string[] = modules.map((module) => module.id);

type DraftShape = {
  type: string;
  moduleId: string;
  difficulty: string;
  prompt: string;
  options: readonly string[];
  correctOptionId: string;
  explanation: string;
  stemId: string;
};

export function isQuestionType(value: string): value is QuestionType {
  return value === "practice" || value === "pre" || value === "post";
}

export function isQuestionDifficulty(value: string): value is QuestionDifficulty {
  return value === "easy" || value === "medium" || value === "hard";
}

export function isOptionId(value: string): value is OptionId {
  return optionIds.some((id) => id === value);
}

export function questionDraftIssues(
  draft: DraftShape,
  context: {
    moduleIds: readonly string[];
    questions: readonly Question[];
    editingId: string | null;
  },
): DraftIssue[] {
  const issues: DraftIssue[] = [];

  if (!isQuestionType(draft.type)) {
    issues.push({ path: "type", message: questionFieldErrors.type });
  }
  if (!context.moduleIds.includes(draft.moduleId)) {
    issues.push({ path: "moduleId", message: questionFieldErrors.module });
  }
  if (!isQuestionDifficulty(draft.difficulty)) {
    issues.push({ path: "difficulty", message: questionFieldErrors.difficulty });
  }

  const prompt = draft.prompt.trim();
  if (prompt.length === 0) {
    issues.push({ path: "prompt", message: questionFieldErrors.prompt });
  } else if (prompt.length > questionLimits.prompt) {
    issues.push({ path: "prompt", message: questionFieldErrors.promptLong });
  }

  const optionTexts = draft.options.map((option) => option.trim());
  if (optionTexts.length !== 4) {
    issues.push({ path: "optionA", message: questionFieldErrors.option });
  }
  const seen = new Set<string>();
  optionTexts.forEach((text, index) => {
    const path = optionFields[index];
    if (!path) {
      return;
    }
    if (text.length === 0) {
      issues.push({ path, message: questionFieldErrors.option });
      return;
    }
    if (text.length > questionLimits.option) {
      issues.push({ path, message: questionFieldErrors.optionLong });
      return;
    }
    const key = text.toLowerCase();
    if (seen.has(key)) {
      issues.push({ path, message: questionFieldErrors.optionDuplicate });
      return;
    }
    seen.add(key);
  });

  if (!isOptionId(draft.correctOptionId)) {
    issues.push({ path: "correctOptionId", message: questionFieldErrors.correct });
  }

  const explanation = draft.explanation.trim();
  if (explanation.length === 0) {
    issues.push({ path: "explanation", message: questionFieldErrors.explanation });
  } else if (explanation.length > questionLimits.explanation) {
    issues.push({ path: "explanation", message: questionFieldErrors.explanationLong });
  }

  if (draft.type === "pre" || draft.type === "post") {
    const stemId = draft.stemId.trim();
    if (stemId.length === 0) {
      issues.push({ path: "stemId", message: questionFieldErrors.stem });
    } else if (stemId.length > questionLimits.stem) {
      issues.push({ path: "stemId", message: questionFieldErrors.stemLong });
    } else if (stemId.length < 3 || !stemPattern.test(stemId)) {
      issues.push({ path: "stemId", message: questionFieldErrors.stemShape });
    } else if (
      context.questions.some(
        (question) =>
          question.id !== context.editingId &&
          question.type === draft.type &&
          "stemId" in question &&
          question.stemId === stemId,
      )
    ) {
      issues.push({ path: "stemId", message: questionFieldErrors.stemTaken });
    }
  }

  return issues;
}

export function assertQuestionDraft(
  draft: QuestionDraft,
  context: {
    moduleIds: readonly string[];
    questions: readonly Question[];
    editingId: string | null;
  },
): void {
  const first = questionDraftIssues(draft, context)[0];
  if (first) {
    throw new Error(first.message);
  }
}

export function buildQuestion(id: string, draft: QuestionDraft): Question {
  const options = optionIds.map((optionId, index) => {
    const text = draft.options[index];
    if (text == null) {
      throw new Error(questionFieldErrors.option);
    }

    return { id: optionId, text: text.trim() };
  });
  const shared = {
    id,
    moduleId: draft.moduleId,
    difficulty: draft.difficulty,
    prompt: draft.prompt.trim(),
    options,
    correctOptionId: draft.correctOptionId,
    explanation: draft.explanation.trim(),
  };

  if (draft.type === "practice") {
    return { ...shared, type: "practice" };
  }

  return { ...shared, type: draft.type, stemId: draft.stemId.trim() };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

/** Accepts a question previously written by this admin list. */
export function readStoredQuestion(value: unknown, moduleIds: readonly string[]): Question | null {
  if (!isRecord(value) || !Array.isArray(value.options) || value.options.length !== 4) {
    return null;
  }

  const storedOptions: readonly unknown[] = value.options.slice(0, 4);

  const id = readString(value.id);
  const moduleId = readString(value.moduleId);
  const prompt = readString(value.prompt);
  const explanation = readString(value.explanation);
  if (
    !id ||
    !moduleId ||
    !moduleIds.includes(moduleId) ||
    !prompt ||
    !explanation ||
    typeof value.type !== "string" ||
    !isQuestionType(value.type) ||
    typeof value.difficulty !== "string" ||
    !isQuestionDifficulty(value.difficulty) ||
    typeof value.correctOptionId !== "string" ||
    !isOptionId(value.correctOptionId)
  ) {
    return null;
  }

  const options = optionIds.map((optionId, index) => {
    const option = storedOptions[index];
    if (!isRecord(option) || option.id !== optionId) {
      return null;
    }

    const text = readString(option.text);
    return text ? { id: optionId, text } : null;
  });
  if (options.some((option) => option === null)) {
    return null;
  }

  const ready = options.filter((option): option is { id: OptionId; text: string } => option !== null);
  const unique = new Set(ready.map((option) => option.text.toLowerCase()));
  if (unique.size !== ready.length) {
    return null;
  }

  if (value.type === "practice") {
    return {
      id,
      type: "practice",
      moduleId,
      difficulty: value.difficulty,
      prompt,
      options: ready,
      correctOptionId: value.correctOptionId,
      explanation,
    };
  }

  const stemId = readString(value.stemId);
  if (!stemId || stemId.length > questionLimits.stem || !stemPattern.test(stemId)) {
    return null;
  }

  return {
    id,
    type: value.type,
    moduleId,
    stemId,
    difficulty: value.difficulty,
    prompt,
    options: ready,
    correctOptionId: value.correctOptionId,
    explanation,
  };
}

function cloneQuestion(question: Question): Question {
  const options = question.options.map((option) => ({ id: option.id, text: option.text }));
  if (question.type === "practice") {
    return { ...question, options };
  }

  return { ...question, options };
}

/** Practice, pre, and post questions from the course catalogue, in course order. */
export function catalogueQuestions(): Question[] {
  return [...practiceQuestions, ...preAssessmentQuestions, ...postAssessmentQuestions].map(
    cloneQuestion,
  );
}
