import { POST_ASSESSMENT_MODULE_THRESHOLD_PERCENT } from "@/data/study";

/** Whole modules required to reach the post-assessment threshold. */
export function postAssessmentModulesRequired(moduleCount: number): number {
  if (!Number.isInteger(moduleCount) || moduleCount <= 0) {
    return 0;
  }

  return Math.ceil((moduleCount * POST_ASSESSMENT_MODULE_THRESHOLD_PERCENT) / 100);
}

/** True when completed modules are at least the configured percentage. */
export function isPostAssessmentUnlocked(
  completedModuleCount: number,
  moduleCount: number,
): boolean {
  if (!Number.isInteger(moduleCount) || moduleCount <= 0) {
    return false;
  }
  if (!Number.isInteger(completedModuleCount) || completedModuleCount < 0) {
    return false;
  }

  return (
    completedModuleCount * 100 >= moduleCount * POST_ASSESSMENT_MODULE_THRESHOLD_PERCENT
  );
}
