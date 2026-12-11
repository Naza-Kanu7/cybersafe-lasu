"use client";

import { useEffect, useState } from "react";
import { useLearningProgress } from "@/hooks/use-learning-progress";
import { assessmentService } from "@/services";
import { useProgressStore } from "@/stores/progress-store";
import type { AssessmentResult } from "@/types/assessment";

const ASSESSMENT_ERROR = "Assessment scores could not be loaded on this device.";

type AssessmentSnapshot = {
  hasConsent: boolean;
  consentAt: string | null;
  pre: AssessmentResult | null;
  post: AssessmentResult | null;
};

export function useDashboard() {
  const { ready, loadError, overall, progress } = useLearningProgress();
  const quizAttempts = useProgressStore((state) => state.quizAttempts);
  const [assessment, setAssessment] = useState<AssessmentSnapshot | null>(null);
  const [assessmentError, setAssessmentError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [participation, pre, post] = await Promise.all([
          assessmentService.getCurrentParticipation(),
          assessmentService.getResult("pre"),
          assessmentService.getResult("post"),
        ]);
        if (!active) {
          return;
        }

        setAssessment({
          hasConsent: participation !== null,
          consentAt: participation?.consent.recordedAt ?? null,
          pre,
          post,
        });
        setAssessmentError(null);
      } catch {
        if (!active) {
          return;
        }
        setAssessmentError(ASSESSMENT_ERROR);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const progressSettled = ready || loadError !== null;

  return {
    ready: progressSettled && (assessment !== null || assessmentError !== null),
    loadError,
    assessmentError,
    scoresLoaded: assessment !== null,
    overall,
    progress,
    quizAttempts,
    hasConsent: assessment?.hasConsent ?? false,
    consentAt: assessment?.consentAt ?? null,
    pre: assessment?.pre ?? null,
    post: assessment?.post ?? null,
  };
}
