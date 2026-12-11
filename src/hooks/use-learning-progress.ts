"use client";

import { useEffect } from "react";
import { ensureGuestParticipantId } from "@/services";
import { useAuthStore } from "@/stores/auth-store";
import { useProgressStore } from "@/stores/progress-store";

const LOAD_ERROR = "Progress could not be loaded on this device.";

export function useLearningProgress() {
  const ready = useProgressStore((state) => state.hydrated);
  const loadError = useProgressStore((state) => state.loadError);
  const overall = useProgressStore((state) => state.overall);
  const progress = useProgressStore((state) => state.progress);
  const participantId = useProgressStore((state) => state.participantId);
  const load = useProgressStore((state) => state.load);
  const markLessonComplete = useProgressStore((state) => state.markLessonComplete);
  const recordQuizAttempt = useProgressStore((state) => state.recordQuizAttempt);
  const authStatus = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const hydrate = useAuthStore((state) => state.hydrate);
  const continueAsGuest = useAuthStore((state) => state.continueAsGuest);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (authStatus === "loading") {
      return;
    }

    let nextId: string;
    try {
      nextId = user?.participantId ?? ensureGuestParticipantId();
    } catch {
      useProgressStore.setState({ loadError: LOAD_ERROR });
      return;
    }

    if (!user && authStatus === "anonymous") {
      continueAsGuest();
    }

    const current = useProgressStore.getState();
    if (current.hydrated && current.participantId === nextId && current.loadError === null) {
      return;
    }

    void load(nextId);
  }, [authStatus, user, load, continueAsGuest]);

  return {
    ready,
    loadError,
    participantId,
    overall,
    progress,
    markLessonComplete,
    recordQuizAttempt,
  };
}
