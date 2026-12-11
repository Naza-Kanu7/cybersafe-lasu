import { moduleSummaries, modules } from "@/data/modules";
import { practiceQuestionsByModule } from "@/data/questions";
import { postAssessmentQuestions } from "@/data/questions/post-assessment";
import { preAssessmentQuestions } from "@/data/questions/pre-assessment";
import { scenariosFor } from "@/data/scenarios";
import type { ContentService } from "@/services/content-service";
import type { AssessmentPhase } from "@/types/assessment";
import type { PracticeQuestion } from "@/types/question";

function practiceQuestionsFor(moduleId: string): readonly PracticeQuestion[] | null {
  for (const [id, questions] of Object.entries(practiceQuestionsByModule)) {
    if (id === moduleId) {
      return questions;
    }
  }

  return null;
}

/** Reads the typed catalogue in src/data. Progress is stored separately. */
export function createLocalContentService(): ContentService {
  return {
    async getModuleSummaries() {
      return moduleSummaries;
    },

    async getModules() {
      return modules;
    },

    async getModule(moduleId) {
      return modules.find((courseModule) => courseModule.id === moduleId) ?? null;
    },

    async getLesson(moduleId, lessonId) {
      const courseModule = modules.find((item) => item.id === moduleId);
      if (!courseModule) {
        return null;
      }

      return courseModule.lessons.find((lesson) => lesson.id === lessonId) ?? null;
    },

    async getScenarios(moduleId) {
      if (!modules.some((courseModule) => courseModule.id === moduleId)) {
        throw new Error(`Unknown module: ${moduleId}`);
      }

      return scenariosFor(moduleId);
    },

    async getScenario(moduleId, scenarioId) {
      if (!modules.some((courseModule) => courseModule.id === moduleId)) {
        throw new Error(`Unknown module: ${moduleId}`);
      }

      return scenariosFor(moduleId).find((scenario) => scenario.id === scenarioId) ?? null;
    },

    async getPracticeQuestions(moduleId) {
      const questions = practiceQuestionsFor(moduleId);
      if (!questions) {
        throw new Error(`Unknown module: ${moduleId}`);
      }

      return questions;
    },

    async getAssessmentQuestions(phase: AssessmentPhase) {
      return phase === "pre" ? preAssessmentQuestions : postAssessmentQuestions;
    },
  };
}
