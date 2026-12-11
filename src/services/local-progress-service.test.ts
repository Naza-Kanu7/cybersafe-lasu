import { describe, expect, it } from "vitest";
import { learningStreak } from "@/lib/learning-streak";
import type { ContentService } from "@/services/content-service";
import { createLocalProgressService } from "@/services/local-progress-service";
import type { ProgressService } from "@/services/progress-service";
import type { KeyValueStorage } from "@/services/storage";
import type { QuizAttempt } from "@/types/assessment";
import type { Module } from "@/types/module";
import type { EarnedBadge, Progress } from "@/types/progress";

const PROGRESS_KEY = "cybersafe-lasu.progress.v1";

const phishingLessons = ["phishing-a", "phishing-b"] as const;
const passwordLessons = ["password-a", "password-b"] as const;

function memoryStorage(): KeyValueStorage {
  const items = new Map<string, string>();
  return {
    getItem(key) {
      const value = items.get(key);
      return value === undefined ? null : value;
    },
    setItem(key, value) {
      items.set(key, value);
    },
    removeItem(key) {
      items.delete(key);
    },
  };
}

function lesson(moduleId: string, id: string, order: number) {
  return {
    id,
    moduleId,
    order,
    title: id,
    estimatedMinutes: 1,
    content: "Lesson body",
  };
}

function courseModule(id: string, lessonIds: readonly string[], order: number): Module {
  return {
    id,
    title: id,
    description: id,
    kind: "core",
    label: `Module ${order}`,
    icon: "mail",
    order,
    lessons: lessonIds.map((lessonId, index) => lesson(id, lessonId, index + 1)),
  };
}

function catalogue(): ContentService {
  const modules = [
    courseModule("phishing", phishingLessons, 1),
    courseModule("password-hygiene", passwordLessons, 2),
  ];

  return {
    async getModuleSummaries() {
      return modules;
    },
    async getModules() {
      return modules;
    },
    async getModule(moduleId) {
      return modules.find((item) => item.id === moduleId) ?? null;
    },
    async getLesson(moduleId, lessonId) {
      const course = modules.find((item) => item.id === moduleId);
      return course?.lessons.find((item) => item.id === lessonId) ?? null;
    },
    async getScenarios() {
      return [];
    },
    async getScenario() {
      return null;
    },
    async getPracticeQuestions() {
      return [];
    },
    async getAssessmentQuestions() {
      return [];
    },
  };
}

function serviceWith(storage: KeyValueStorage = memoryStorage()): ProgressService {
  return createLocalProgressService(catalogue(), storage);
}

function atLocalNoon(dayOffset: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + dayOffset);
  return date.toISOString();
}

function practiceAttempt(input: {
  id: string;
  participantId: string;
  moduleId: string;
  correct: boolean;
  submittedAt?: string;
}): QuizAttempt {
  return {
    id: input.id,
    participantId: input.participantId,
    type: "practice",
    moduleId: input.moduleId,
    answers: [
      {
        questionId: "q1",
        selectedOptionId: input.correct ? "b" : "a",
        correct: input.correct,
      },
    ],
    correctCount: input.correct ? 1 : 0,
    questionCount: 1,
    submittedAt: input.submittedAt ?? new Date().toISOString(),
  };
}

function badgeIds(progress: Progress): string[] {
  return progress.earnedBadges.map((badge) => badge.badgeId);
}

function moduleProgress(progress: Progress, moduleId: string) {
  return progress.modules.find((item) => item.moduleId === moduleId);
}

type StoredRecord = {
  progress: Progress;
  quizAttempts: readonly QuizAttempt[];
};

function seed(storage: KeyValueStorage, records: Record<string, StoredRecord>): void {
  storage.setItem(
    PROGRESS_KEY,
    JSON.stringify({ version: 1, byParticipantId: records }),
  );
}

function emptyProgress(participantId: string, earnedBadges: readonly EarnedBadge[] = []): Progress {
  return {
    participantId,
    modules: [],
    earnedBadges,
    updatedAt: "2024-01-01T00:00:00.000Z",
  };
}

async function finishModule(
  service: ProgressService,
  participantId: string,
  moduleId: string,
  lessonIds: readonly string[],
  correct: boolean,
): Promise<Progress> {
  for (const lessonId of lessonIds) {
    await service.markLessonComplete(participantId, moduleId, lessonId);
  }
  await service.recordQuizAttempt(
    practiceAttempt({
      id: `${moduleId}-quiz`,
      participantId,
      moduleId,
      correct,
    }),
  );
  return service.markScenarioComplete(participantId, moduleId);
}

describe("progress completion", () => {
  it("records a lesson once, then a quiz and scenario, and reloads it", async () => {
    const storage = memoryStorage();
    const service = serviceWith(storage);
    const participantId = "guest-learner";

    const saved = await service.markLessonComplete(participantId, "phishing", "phishing-a");
    const again = await service.markLessonComplete(participantId, "phishing", "phishing-a");
    const phishing = moduleProgress(saved, "phishing");

    expect(phishing?.completedLessonIds).toEqual(["phishing-a"]);
    expect(phishing?.lessonCompletedAt?.["phishing-a"]).toBeTruthy();
    expect(again.updatedAt).toBe(saved.updatedAt);
    expect(badgeIds(saved)).toEqual(["first-lesson"]);

    await service.recordQuizAttempt(
      practiceAttempt({
        id: "quiz-new",
        participantId,
        moduleId: "phishing",
        correct: false,
        submittedAt: "2024-05-02T12:00:00.000Z",
      }),
    );
    const withOlderAttempt = await service.recordQuizAttempt(
      practiceAttempt({
        id: "quiz-old",
        participantId,
        moduleId: "phishing",
        correct: true,
        submittedAt: "2024-05-01T12:00:00.000Z",
      }),
    );
    expect(moduleProgress(withOlderAttempt, "phishing")?.quizAttemptId).toBe("quiz-new");
    expect(moduleProgress(withOlderAttempt, "phishing")?.completedAt).toBeUndefined();

    const attempts = await service.getQuizAttempts(participantId);
    expect(attempts.map((attempt) => attempt.id)).toEqual(["quiz-new", "quiz-old"]);

    const finished = await service.markScenarioComplete(participantId, "phishing");
    const completed = moduleProgress(finished, "phishing");
    expect(completed?.scenarioCompletedAt).toBeTruthy();
    expect(completed?.completedAt).toBeUndefined();

    await service.markLessonComplete(participantId, "phishing", "phishing-b");
    const moduleDone = await service.markScenarioComplete(participantId, "phishing");
    const done = moduleProgress(moduleDone, "phishing");
    expect(done?.completedAt).toBeTruthy();
    expect(done?.scenarioCompletedAt).toBe(completed?.scenarioCompletedAt);
    expect(badgeIds(moduleDone)).toEqual(["first-lesson", "phishing-pro", "perfect-quiz"]);

    const reloaded = await createLocalProgressService(catalogue(), storage).getProgress(participantId);
    expect(moduleProgress(reloaded, "phishing")?.completedLessonIds).toEqual([
      "phishing-a",
      "phishing-b",
    ]);
  });

  it("keeps a pre-assessment off the module quiz", async () => {
    const service = serviceWith();
    const participantId = "guest-pre";
    await service.recordQuizAttempt({
      id: "pre-1",
      participantId,
      type: "pre",
      answers: [{ questionId: "q1", selectedOptionId: "a", correct: true }],
      correctCount: 1,
      questionCount: 1,
      submittedAt: "2024-05-01T12:00:00.000Z",
    });

    const overall = await service.getOverallProgress(participantId);
    expect(overall.completedQuizCount).toBe(0);
    expect(await service.getQuizAttempts(participantId)).toHaveLength(1);
  });

  it("summarises steps as lessons, quizzes, and scenarios", async () => {
    const service = serviceWith();
    const participantId = "guest-steps";

    const started = await service.getOverallProgress(participantId);
    expect(started.percentage).toBe(0);
    expect(started.lessonCount).toBe(4);
    expect(started.quizCount).toBe(2);
    expect(started.scenarioCount).toBe(2);

    await service.markLessonComplete(participantId, "phishing", "phishing-a");
    const oneLesson = await service.getOverallProgress(participantId);
    expect(oneLesson.completedLessonCount).toBe(1);
    expect(oneLesson.percentage).toBe(13);
    expect(oneLesson.modules[0]).toMatchObject({
      moduleId: "phishing",
      completedLessonCount: 1,
      quizCompleted: false,
      scenarioCompleted: false,
      completed: false,
    });

    await service.recordQuizAttempt(
      practiceAttempt({
        id: "phishing-quiz",
        participantId,
        moduleId: "phishing",
        correct: false,
      }),
    );
    expect((await service.getOverallProgress(participantId)).percentage).toBe(25);

    await finishModule(service, participantId, "phishing", phishingLessons, false);
    const half = await service.getOverallProgress(participantId);
    expect(half.percentage).toBe(50);
    expect(half.completedModuleCount).toBe(1);
    expect(badgeIds(await service.getProgress(participantId))).not.toContain("perfect-quiz");

    await finishModule(service, participantId, "password-hygiene", passwordLessons, true);
    const done = await service.getOverallProgress(participantId);
    expect(done.percentage).toBe(100);
    expect(done.completedModuleCount).toBe(2);
    expect(badgeIds(await service.getProgress(participantId))).toEqual([
      "first-lesson",
      "phishing-pro",
      "password-master",
      "perfect-quiz",
      "completed-all-modules",
    ]);
  });

  it("rejects unknown course items and a quiz whose score does not match", async () => {
    const service = serviceWith();
    await expect(service.markLessonComplete("  ", "phishing", "phishing-a")).rejects.toThrow(
      "A participant id is required.",
    );
    await expect(service.markLessonComplete("guest-1", "missing", "phishing-a")).rejects.toThrow(
      "Unknown module: missing",
    );
    await expect(service.markLessonComplete("guest-1", "phishing", "missing")).rejects.toThrow(
      "Unknown lesson: missing",
    );
    await expect(
      service.recordQuizAttempt({
        ...practiceAttempt({
          id: "bad-score",
          participantId: "guest-1",
          moduleId: "phishing",
          correct: true,
        }),
        correctCount: 0,
      }),
    ).rejects.toThrow("Quiz attempt correctCount does not match its answers.");
  });

  it("ignores a progress file that is not valid JSON", async () => {
    const storage = memoryStorage();
    storage.setItem(PROGRESS_KEY, "{");
    const progress = await serviceWith(storage).getProgress("guest-1");
    expect(progress.modules).toEqual([]);
    expect(progress.earnedBadges).toEqual([]);
  });
});

describe("guest-to-account merge", () => {
  it("unions lessons, keeps the earlier time, and moves quiz attempts", async () => {
    const storage = memoryStorage();
    const service = serviceWith(storage);
    const guestId = "guest-ada";
    const accountId = "account-ada";
    const earlier = "2024-01-01T00:00:00.000Z";
    const later = "2024-06-01T00:00:00.000Z";

    seed(storage, {
      [guestId]: {
        progress: {
          participantId: guestId,
          modules: [
            {
              moduleId: "phishing",
              completedLessonIds: ["phishing-a"],
              lessonCompletedAt: { "phishing-a": earlier },
            },
          ],
          earnedBadges: [
            { badgeId: "first-lesson", earnedAt: earlier },
            { badgeId: "campus-ambassador", earnedAt: earlier },
          ],
          updatedAt: earlier,
        },
        quizAttempts: [
          practiceAttempt({
            id: "shared-quiz",
            participantId: guestId,
            moduleId: "phishing",
            correct: false,
            submittedAt: earlier,
          }),
          practiceAttempt({
            id: "guest-only",
            participantId: guestId,
            moduleId: "phishing",
            correct: true,
            submittedAt: earlier,
          }),
        ],
      },
      [accountId]: {
        progress: {
          participantId: accountId,
          modules: [
            {
              moduleId: "phishing",
              completedLessonIds: ["phishing-a", "phishing-b"],
              lessonCompletedAt: {
                "phishing-a": later,
                "phishing-b": later,
              },
            },
          ],
          earnedBadges: [{ badgeId: "first-lesson", earnedAt: later }],
          updatedAt: later,
        },
        quizAttempts: [
          practiceAttempt({
            id: "shared-quiz",
            participantId: accountId,
            moduleId: "phishing",
            correct: true,
            submittedAt: later,
          }),
        ],
      },
    });

    const merged = await service.mergeGuestProgress(guestId, accountId);
    const phishing = moduleProgress(merged, "phishing");

    expect(phishing?.completedLessonIds).toEqual(["phishing-a", "phishing-b"]);
    expect(phishing?.lessonCompletedAt).toEqual({
      "phishing-a": earlier,
      "phishing-b": later,
    });
    expect(merged.mergedFromParticipantId).toBe(guestId);
    expect(merged.earnedBadges).toContainEqual({ badgeId: "first-lesson", earnedAt: earlier });
    expect(merged.earnedBadges).toContainEqual({
      badgeId: "campus-ambassador",
      earnedAt: earlier,
    });

    const attempts = await service.getQuizAttempts(accountId);
    expect(attempts).toHaveLength(2);
    expect(attempts.find((attempt) => attempt.id === "shared-quiz")).toMatchObject({
      participantId: accountId,
      correctCount: 1,
    });
    expect(attempts.every((attempt) => attempt.participantId === accountId)).toBe(true);

    const guestAfter = await service.getProgress(guestId);
    expect(guestAfter.modules).toEqual([]);
    expect(await service.getQuizAttempts(guestId)).toEqual([]);

    const second = await service.mergeGuestProgress(guestId, accountId);
    expect(second.mergedFromParticipantId).toBe(guestId);
    expect(moduleProgress(second, "phishing")?.completedLessonIds).toEqual([
      "phishing-a",
      "phishing-b",
    ]);
  });

  it("leaves progress in place when there is nothing to merge", async () => {
    const storage = memoryStorage();
    const service = serviceWith(storage);
    const accountId = "account-empty";
    await service.markLessonComplete(accountId, "phishing", "phishing-a");

    seed(storage, {
      ...(JSON.parse(storage.getItem(PROGRESS_KEY) ?? "{}") as {
        byParticipantId: Record<string, StoredRecord>;
      }).byParticipantId,
      "guest-empty": {
        progress: emptyProgress("guest-empty"),
        quizAttempts: [],
      },
      "student-other": {
        progress: {
          ...emptyProgress("student-other"),
          modules: [
            {
              moduleId: "phishing",
              completedLessonIds: ["phishing-b"],
              lessonCompletedAt: { "phishing-b": "2024-03-01T00:00:00.000Z" },
            },
          ],
        },
        quizAttempts: [],
      },
    });

    const cleared = await service.mergeGuestProgress("guest-empty", accountId);
    expect(cleared.mergedFromParticipantId).toBeUndefined();
    expect(moduleProgress(cleared, "phishing")?.completedLessonIds).toEqual(["phishing-a"]);
    expect((await service.getProgress("guest-empty")).modules).toEqual([]);

    const untouched = await service.mergeGuestProgress("student-other", accountId);
    expect(moduleProgress(untouched, "phishing")?.completedLessonIds).toEqual(["phishing-a"]);
    expect(moduleProgress(await service.getProgress("student-other"), "phishing")?.completedLessonIds).toEqual([
      "phishing-b",
    ]);

    const same = await service.mergeGuestProgress(accountId, accountId);
    expect(moduleProgress(same, "phishing")?.completedLessonIds).toEqual(["phishing-a"]);
    await expect(service.mergeGuestProgress("", accountId)).rejects.toThrow(
      "A participant id is required.",
    );
  });
});

describe("streaks and badge awards", () => {
  it("awards a 3-day streak from consecutive lesson days and reports the current run", async () => {
    const storage = memoryStorage();
    const participantId = "guest-streak";
    const days = [-2, -1, 0].map((offset) => ({
      id: `day-${offset}`,
      at: atLocalNoon(offset),
    }));
    seed(storage, {
      [participantId]: {
        progress: {
          participantId,
          modules: [
            {
              moduleId: "phishing",
              completedLessonIds: days.map((day) => day.id),
              lessonCompletedAt: Object.fromEntries(days.map((day) => [day.id, day.at])),
            },
          ],
          earnedBadges: [],
          updatedAt: days[0]?.at ?? "2024-01-01T00:00:00.000Z",
        },
        quizAttempts: [],
      },
    });

    const progress = await serviceWith(storage).getProgress(participantId);
    const streakBadge = progress.earnedBadges.find((badge) => badge.badgeId === "streak-3");

    expect(badgeIds(progress)).toEqual(["first-lesson", "streak-3"]);
    expect(streakBadge?.earnedAt).toBe(days[2]?.at);
    expect(learningStreak(progress, [])).toEqual({ days: 3, activeToday: true });
  });

  it("keeps an earlier 3-day streak when a later run is reached", async () => {
    const storage = memoryStorage();
    const participantId = "guest-earlier-streak";
    const firstRun = [-10, -9, -8].map((offset) => ({ id: `early-${offset}`, at: atLocalNoon(offset) }));
    const secondRun = [-2, -1, 0].map((offset) => ({ id: `late-${offset}`, at: atLocalNoon(offset) }));
    const days = [...firstRun, ...secondRun];
    seed(storage, {
      [participantId]: {
        progress: {
          participantId,
          modules: [
            {
              moduleId: "phishing",
              completedLessonIds: days.map((day) => day.id),
              lessonCompletedAt: Object.fromEntries(days.map((day) => [day.id, day.at])),
            },
          ],
          earnedBadges: [],
          updatedAt: "2024-01-01T00:00:00.000Z",
        },
        quizAttempts: [],
      },
    });

    const progress = await serviceWith(storage).getProgress(participantId);
    expect(progress.earnedBadges.find((badge) => badge.badgeId === "streak-3")?.earnedAt).toBe(
      firstRun[2]?.at,
    );
    expect(badgeIds(progress)).not.toContain("streak-7");
    expect(learningStreak(progress, [])).toEqual({ days: 3, activeToday: true });
  });

  it("awards a 7-day streak and still counts a run that ended yesterday", async () => {
    const storage = memoryStorage();
    const participantId = "guest-week";
    const days = [-6, -5, -4, -3, -2, -1, 0].map((offset) => ({
      id: `week-${offset}`,
      at: atLocalNoon(offset),
    }));
    seed(storage, {
      [participantId]: {
        progress: {
          participantId,
          modules: [
            {
              moduleId: "phishing",
              completedLessonIds: days.map((day) => day.id),
              lessonCompletedAt: Object.fromEntries(days.map((day) => [day.id, day.at])),
            },
          ],
          earnedBadges: [],
          updatedAt: "2024-01-01T00:00:00.000Z",
        },
        quizAttempts: [
          practiceAttempt({
            id: "week-quiz",
            participantId,
            moduleId: "phishing",
            correct: true,
            submittedAt: days[6]?.at ?? "2024-01-01T00:00:00.000Z",
          }),
        ],
      },
    });

    const progress = await serviceWith(storage).getProgress(participantId);
    expect(badgeIds(progress)).toEqual([
      "first-lesson",
      "perfect-quiz",
      "streak-3",
      "streak-7",
    ]);
    expect(learningStreak(progress, await serviceWith(storage).getQuizAttempts(participantId))).toEqual({
      days: 7,
      activeToday: true,
    });

    const paused = memoryStorage();
    const pausedId = "guest-paused";
    const pausedDays = [-4, -3, -2].map((offset) => ({
      id: `paused-${offset}`,
      at: atLocalNoon(offset),
    }));
    seed(paused, {
      [pausedId]: {
        progress: {
          participantId: pausedId,
          modules: [
            {
              moduleId: "phishing",
              completedLessonIds: pausedDays.map((day) => day.id),
              lessonCompletedAt: Object.fromEntries(pausedDays.map((day) => [day.id, day.at])),
            },
          ],
          earnedBadges: [],
          updatedAt: "2024-01-01T00:00:00.000Z",
        },
        quizAttempts: [],
      },
    });
    const pausedProgress = await serviceWith(paused).getProgress(pausedId);
    expect(badgeIds(pausedProgress)).toContain("streak-3");
    expect(learningStreak(pausedProgress, [])).toEqual({ days: 0, activeToday: false });
  });

  it("keeps a stored badge after the learner no longer qualifies, and moves a late stamp earlier", async () => {
    const storage = memoryStorage();
    const participantId = "guest-badges";
    const lessonAt = "2024-02-01T00:00:00.000Z";
    const lateStamp = "2024-08-01T00:00:00.000Z";
    seed(storage, {
      [participantId]: {
        progress: {
          participantId,
          modules: [
            {
              moduleId: "phishing",
              completedLessonIds: ["phishing-a"],
              lessonCompletedAt: { "phishing-a": lessonAt },
            },
          ],
          earnedBadges: [
            { badgeId: "first-lesson", earnedAt: lateStamp },
            { badgeId: "campus-ambassador", earnedAt: "2023-01-01T00:00:00.000Z" },
          ],
          updatedAt: lateStamp,
        },
        quizAttempts: [],
      },
    });

    const progress = await serviceWith(storage).getProgress(participantId);
    expect(progress.earnedBadges).toContainEqual({ badgeId: "first-lesson", earnedAt: lessonAt });
    expect(progress.earnedBadges).toContainEqual({
      badgeId: "campus-ambassador",
      earnedAt: "2023-01-01T00:00:00.000Z",
    });
  });
});
