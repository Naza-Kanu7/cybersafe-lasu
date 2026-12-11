export type Lesson = {
  id: string;
  moduleId: string;
  /** Position within the module, starting at 1. */
  order: number;
  title: string;
  /** Minutes a learner should expect to spend on this lesson. */
  estimatedMinutes: number;
  /** Lesson body, written in Markdown. */
  content: string;
};
