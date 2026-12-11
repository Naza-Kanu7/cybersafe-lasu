/** Which sitting a question belongs to. */
export type QuestionType = "practice" | "pre" | "post";

/** How demanding the item is. Pre and post copies of one stem share a level. */
export type QuestionDifficulty = "easy" | "medium" | "hard";

export type Option = {
  id: string;
  text: string;
};

type QuestionBase = {
  id: string;
  /**
   * Module the question scores against.
   * Pre and post items keep this so results can be compared by topic.
   */
  moduleId: string;
  difficulty: QuestionDifficulty;
  prompt: string;
  options: readonly Option[];
  /** Id of the correct option. */
  correctOptionId: string;
  /** Shown after the learner answers. */
  explanation: string;
};

export type PracticeQuestion = QuestionBase & {
  type: "practice";
};

export type AssessmentQuestion = QuestionBase & {
  type: "pre" | "post";
  /**
   * Shared id for the pre and post copies of one item.
   * The wording differs. The module and difficulty do not.
   */
  stemId: string;
};

export type Question = PracticeQuestion | AssessmentQuestion;
