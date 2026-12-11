import { cacheLife } from "next/cache";
import { contentService } from "@/services";
import type { AssessmentPhase } from "@/types/assessment";
import type { Module } from "@/types/module";
import type { AssessmentQuestion, PracticeQuestion } from "@/types/question";
import type { Scenario } from "@/types/scenario";

/** Course catalogue. Cached because the typed content does not change per visitor. */
export async function getCourseModules(): Promise<readonly Module[]> {
  "use cache";
  cacheLife("max");
  return contentService.getModules();
}

export async function getCourseModule(moduleId: string): Promise<Module | null> {
  "use cache";
  cacheLife("max");
  return contentService.getModule(moduleId);
}

export async function getCourseScenarios(moduleId: string): Promise<readonly Scenario[]> {
  "use cache";
  cacheLife("max");
  return contentService.getScenarios(moduleId);
}

export async function getCourseScenario(
  moduleId: string,
  scenarioId: string,
): Promise<Scenario | null> {
  "use cache";
  cacheLife("max");
  return contentService.getScenario(moduleId, scenarioId);
}

export async function getCoursePracticeQuestions(
  moduleId: string,
): Promise<readonly PracticeQuestion[]> {
  "use cache";
  cacheLife("max");
  return contentService.getPracticeQuestions(moduleId);
}

export async function getCourseAssessmentQuestions(
  phase: AssessmentPhase,
): Promise<readonly AssessmentQuestion[]> {
  "use cache";
  cacheLife("max");
  return contentService.getAssessmentQuestions(phase);
}
