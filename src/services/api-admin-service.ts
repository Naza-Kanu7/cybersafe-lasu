import { apiUnavailable } from "@/services/api-unavailable";
import type { AdminService } from "@/services/admin-service";

/** Swap-in point for the admin API. Methods reject until that client exists. */
export function createApiAdminService(): AdminService {
  return {
    getOverview: () => apiUnavailable("adminService.getOverview"),
    listQuestions: () => apiUnavailable("adminService.listQuestions"),
    createQuestion: () => apiUnavailable("adminService.createQuestion"),
    updateQuestion: () => apiUnavailable("adminService.updateQuestion"),
    deleteQuestion: () => apiUnavailable("adminService.deleteQuestion"),
    listModules: () => apiUnavailable("adminService.listModules"),
    createModule: () => apiUnavailable("adminService.createModule"),
    updateModule: () => apiUnavailable("adminService.updateModule"),
    deleteModule: () => apiUnavailable("adminService.deleteModule"),
    listLessons: () => apiUnavailable("adminService.listLessons"),
    createLesson: () => apiUnavailable("adminService.createLesson"),
    updateLesson: () => apiUnavailable("adminService.updateLesson"),
    deleteLesson: () => apiUnavailable("adminService.deleteLesson"),
    listScenarios: () => apiUnavailable("adminService.listScenarios"),
    createScenario: () => apiUnavailable("adminService.createScenario"),
    updateScenario: () => apiUnavailable("adminService.updateScenario"),
    deleteScenario: () => apiUnavailable("adminService.deleteScenario"),
    assessmentResultsCsv: () => apiUnavailable("adminService.assessmentResultsCsv"),
    surveyResponsesCsv: () => apiUnavailable("adminService.surveyResponsesCsv"),
  };
}
