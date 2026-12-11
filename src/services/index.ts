import { createApiAdminService } from "@/services/api-admin-service";
import { createApiAssessmentService } from "@/services/api-assessment-service";
import { createApiAuthService } from "@/services/api-auth-service";
import { createApiContentService } from "@/services/api-content-service";
import { createApiProgressService } from "@/services/api-progress-service";
import { createApiSurveyService } from "@/services/api-survey-service";
import { createLocalAdminService } from "@/services/local-admin-service";
import { createLocalAssessmentService } from "@/services/local-assessment-service";
import { createLocalAuthService } from "@/services/local-auth-service";
import { createLocalContentService } from "@/services/local-content-service";
import { createLocalProgressService } from "@/services/local-progress-service";
import { createLocalSurveyService } from "@/services/local-survey-service";
import type { AdminService } from "@/services/admin-service";
import type { AssessmentService } from "@/services/assessment-service";
import type { AuthService } from "@/services/auth-service";
import type { ContentService } from "@/services/content-service";
import type { ProgressService } from "@/services/progress-service";
import type { SurveyService } from "@/services/survey-service";
import { localServicesEnabled } from "@/services/service-mode";

export type { AdminService, LessonDraft, ModuleDraft, QuestionDraft } from "@/services/admin-service";
export type {
  AssessmentService,
  Participation,
  ParticipationInput,
  RecordAssessmentResultInput,
} from "@/services/assessment-service";
export type {
  AuthService,
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "@/services/auth-service";
export type { ContentService } from "@/services/content-service";
export type { ProgressService } from "@/services/progress-service";
export type { RecordSurveyInput, SurveyService } from "@/services/survey-service";
export { createApiAdminService } from "@/services/api-admin-service";
export { createApiAssessmentService } from "@/services/api-assessment-service";
export { createApiAuthService } from "@/services/api-auth-service";
export { createApiContentService } from "@/services/api-content-service";
export { createApiProgressService } from "@/services/api-progress-service";
export { createApiSurveyService } from "@/services/api-survey-service";
export { createLocalAdminService } from "@/services/local-admin-service";
export { createLocalAssessmentService } from "@/services/local-assessment-service";
export { createLocalAuthService } from "@/services/local-auth-service";
export { createLocalContentService } from "@/services/local-content-service";
export { createLocalProgressService } from "@/services/local-progress-service";
export { createLocalSurveyService } from "@/services/local-survey-service";
export { MERGE_GUEST_PROGRESS_NOT_READY } from "@/services/progress-service";
export { localServicesEnabled } from "@/services/service-mode";
export { ensureGuestParticipantId } from "@/services/guest-session";

/** Builds the service set from NEXT_PUBLIC_USE_MOCK. */
export function createServices(): {
  contentService: ContentService;
  progressService: ProgressService;
  assessmentService: AssessmentService;
  authService: AuthService;
  surveyService: SurveyService;
  adminService: AdminService;
} {
  if (localServicesEnabled()) {
    const contentService = createLocalContentService();
    const progressService = createLocalProgressService(contentService);
    const authService = createLocalAuthService(progressService);
    return {
      contentService,
      progressService,
      assessmentService: createLocalAssessmentService(),
      authService,
      surveyService: createLocalSurveyService(),
      adminService: createLocalAdminService(authService),
    };
  }

  return {
    contentService: createApiContentService(),
    progressService: createApiProgressService(),
    assessmentService: createApiAssessmentService(),
    authService: createApiAuthService(),
    surveyService: createApiSurveyService(),
    adminService: createApiAdminService(),
  };
}

const services = createServices();

export const contentService = services.contentService;
export const progressService = services.progressService;
export const assessmentService = services.assessmentService;
export const authService = services.authService;
export const surveyService = services.surveyService;
export const adminService = services.adminService;
