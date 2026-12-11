export const consentPath = "/consent";

export const preAssessmentPath = "/assessment/pre";

export const postAssessmentPath = "/assessment/post";

export const certificatePath = "/certificate";

export const feedbackPath = "/feedback";

export function modulePath(moduleId: string): string {
  return `/modules/${moduleId}`;
}

export function lessonPath(moduleId: string, lessonId: string): string {
  return `/modules/${moduleId}/lesson/${lessonId}`;
}

export function quizPath(moduleId: string): string {
  return `/modules/${moduleId}/quiz`;
}

export function scenarioPath(moduleId: string, scenarioId?: string): string {
  const base = `/modules/${moduleId}/scenario`;
  return scenarioId ? `${base}/${scenarioId}` : base;
}
