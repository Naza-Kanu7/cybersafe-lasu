import type { LessonDraft, ModuleDraft } from "@/lib/admin-content";
import type { QuestionDraft } from "@/lib/admin-questions";
import type { AdminOverview } from "@/types/admin";
import type { Lesson } from "@/types/lesson";
import type { Module } from "@/types/module";
import type { Question } from "@/types/question";
import type { Scenario } from "@/types/scenario";

/**
 * Administrator analytics, content editing, question editing, and CSV export.
 * The local implementation uses a fixed mock cohort for scores and stores edits
 * in this browser. Content edits do not replace the typed course in src/data.
 * A NestJS client can replace these methods.
 */
export interface AdminService {
  getOverview(): Promise<AdminOverview>;
  listQuestions(): Promise<readonly Question[]>;
  createQuestion(input: QuestionDraft): Promise<Question>;
  updateQuestion(id: string, input: QuestionDraft): Promise<Question>;
  deleteQuestion(id: string): Promise<void>;
  listModules(): Promise<readonly Module[]>;
  createModule(input: ModuleDraft): Promise<Module>;
  updateModule(id: string, input: ModuleDraft): Promise<Module>;
  deleteModule(id: string): Promise<void>;
  listLessons(moduleId: string): Promise<readonly Lesson[]>;
  createLesson(input: LessonDraft): Promise<Lesson>;
  updateLesson(id: string, input: LessonDraft): Promise<Lesson>;
  deleteLesson(id: string): Promise<void>;
  listScenarios(moduleId: string): Promise<readonly Scenario[]>;
  /** JSON text for one scenario object. */
  createScenario(scenarioJson: string): Promise<Scenario>;
  /** JSON text for one scenario object. The id in the JSON must stay `id`. */
  updateScenario(id: string, scenarioJson: string): Promise<Scenario>;
  deleteScenario(id: string): Promise<void>;
  /** CSV of mock pre and post results, including a header row. */
  assessmentResultsCsv(): Promise<string>;
  /** CSV of mock SUS responses, including a header row. */
  surveyResponsesCsv(): Promise<string>;
}

export type { LessonDraft, ModuleDraft, QuestionDraft };
