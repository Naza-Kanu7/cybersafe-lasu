"use client";

import { create } from "zustand";
import { progressService } from "@/services";
import type { QuizAttempt } from "@/types/assessment";
import type { OverallProgress, Progress } from "@/types/progress";

type ProgressState = {
  participantId: string | null;
  progress: Progress | null;
  quizAttempts: readonly QuizAttempt[];
  overall: OverallProgress | null;
  /**
   * False until load() has read storage on the client.
   * The empty starting values match the server render.
   */
  hydrated: boolean;
  loadError: string | null;
  load: (participantId: string) => Promise<void>;
  markLessonComplete: (moduleId: string, lessonId: string) => Promise<void>;
  recordQuizAttempt: (attempt: QuizAttempt) => Promise<void>;
  markScenarioComplete: (moduleId: string) => Promise<void>;
  reset: () => void;
};

function requireParticipant(participantId: string | null): string {
  if (!participantId) {
    throw new Error("Load progress before updating it.");
  }

  return participantId;
}

async function readParticipant(participantId: string): Promise<
  Pick<ProgressState, "participantId" | "progress" | "quizAttempts" | "overall" | "hydrated">
> {
  const [progress, quizAttempts, overall] = await Promise.all([
    progressService.getProgress(participantId),
    progressService.getQuizAttempts(participantId),
    progressService.getOverallProgress(participantId),
  ]);

  return {
    participantId,
    progress,
    quizAttempts,
    overall,
    hydrated: true,
  };
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  participantId: null,
  progress: null,
  quizAttempts: [],
  overall: null,
  hydrated: false,
  loadError: null,

  load: async (participantId) => {
    try {
      const next = await readParticipant(participantId);
      set({ ...next, loadError: null });
    } catch {
      set({ loadError: "Progress could not be loaded on this device." });
    }
  },

  markLessonComplete: async (moduleId, lessonId) => {
    const participantId = requireParticipant(get().participantId);
    await progressService.markLessonComplete(participantId, moduleId, lessonId);
    set(await readParticipant(participantId));
  },

  recordQuizAttempt: async (attempt) => {
    const participantId = requireParticipant(get().participantId);
    if (attempt.participantId !== participantId) {
      throw new Error("Quiz attempt does not match the active participant.");
    }

    await progressService.recordQuizAttempt(attempt);
    set(await readParticipant(participantId));
  },

  markScenarioComplete: async (moduleId) => {
    const participantId = requireParticipant(get().participantId);
    await progressService.markScenarioComplete(participantId, moduleId);
    set(await readParticipant(participantId));
  },

  reset: () => {
    set({
      participantId: null,
      progress: null,
      quizAttempts: [],
      overall: null,
      hydrated: false,
      loadError: null,
    });
  },
}));
