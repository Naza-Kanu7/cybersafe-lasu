import type { AssessmentPhase } from "@/types/assessment";
import type { Lesson } from "@/types/lesson";
import type { Module, ModuleSummary } from "@/types/module";
import type { AssessmentQuestion, PracticeQuestion } from "@/types/question";
import type { Scenario } from "@/types/scenario";

/** Read-only course catalogue. Local today, HTTP when the API is connected. */
export interface ContentService {
  getModuleSummaries(): Promise<readonly ModuleSummary[]>;
  getModules(): Promise<readonly Module[]>;
  getModule(moduleId: string): Promise<Module | null>;
  getLesson(moduleId: string, lessonId: string): Promise<Lesson | null>;
  getScenarios(moduleId: string): Promise<readonly Scenario[]>;
  getScenario(moduleId: string, scenarioId: string): Promise<Scenario | null>;
  getPracticeQuestions(moduleId: string): Promise<readonly PracticeQuestion[]>;
  getAssessmentQuestions(
    phase: AssessmentPhase,
  ): Promise<readonly AssessmentQuestion[]>;
}
