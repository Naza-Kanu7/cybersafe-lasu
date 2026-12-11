import type {
  AssessmentQuestion,
  PracticeQuestion,
  QuestionDifficulty,
} from "@/types/question";

const optionIds = ["a", "b", "c", "d"] as const;

type OptionTexts = readonly [string, string, string, string];
type CorrectIndex = 0 | 1 | 2 | 3;

function toOptions(texts: OptionTexts) {
  return optionIds.map((id, index) => ({
    id,
    text: texts[index],
  }));
}

export function practiceQuestion(input: {
  moduleId: string;
  number: number;
  difficulty: QuestionDifficulty;
  prompt: string;
  options: OptionTexts;
  correctIndex: CorrectIndex;
  explanation: string;
}): PracticeQuestion {
  const number = String(input.number).padStart(2, "0");

  return {
    id: `${input.moduleId}-practice-${number}`,
    type: "practice",
    moduleId: input.moduleId,
    difficulty: input.difficulty,
    prompt: input.prompt,
    options: toOptions(input.options),
    correctOptionId: optionIds[input.correctIndex],
    explanation: input.explanation,
  };
}

export function assessmentQuestion(input: {
  phase: "pre" | "post";
  moduleId: string;
  stemId: string;
  difficulty: QuestionDifficulty;
  prompt: string;
  options: OptionTexts;
  correctIndex: CorrectIndex;
  explanation: string;
}): AssessmentQuestion {
  return {
    id: `${input.phase}-${input.stemId}`,
    type: input.phase,
    moduleId: input.moduleId,
    stemId: input.stemId,
    difficulty: input.difficulty,
    prompt: input.prompt,
    options: toOptions(input.options),
    correctOptionId: optionIds[input.correctIndex],
    explanation: input.explanation,
  };
}
