import { awardBadges } from "@/lib/badge-awards";
import type { ContentService } from "@/services/content-service";
import { reassignLocalAssessmentParticipant } from "@/services/local-assessment-service";
import { reassignLocalSurveyParticipant } from "@/services/local-survey-service";
import type { ProgressService } from "@/services/progress-service";
import { browserStorage, type KeyValueStorage } from "@/services/storage";
import type { QuizAnswer, QuizAttempt } from "@/types/assessment";
import type { IsoDateTime } from "@/types/common";
import type { Module } from "@/types/module";
import type {
  EarnedBadge,
  ModuleProgress,
  ModuleProgressStatus,
  OverallProgress,
  Progress,
} from "@/types/progress";

const STORAGE_KEY = "cybersafe-lasu.progress.v1";

type StorageSource = KeyValueStorage | "browser";

type ParticipantRecord = {
  progress: Progress;
  quizAttempts: readonly QuizAttempt[];
};

type ProgressFile = {
  version: 1;
  byParticipantId: Record<string, ParticipantRecord>;
};

function now(): IsoDateTime {
  return new Date().toISOString();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertParticipantId(participantId: string): void {
  if (participantId.trim().length === 0) {
    throw new Error("A participant id is required.");
  }
}

/** Stable placeholder until the first saved update. */
function emptyProgress(participantId: string): Progress {
  return {
    participantId,
    modules: [],
    earnedBadges: [],
    updatedAt: new Date(0).toISOString(),
  };
}

function emptyFile(): ProgressFile {
  return { version: 1, byParticipantId: {} };
}

function readString(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0) {
    return null;
  }

  return value;
}

function readLessonIds(value: unknown): readonly string[] | null {
  if (!Array.isArray(value) || value.some((id) => typeof id !== "string" || id.length === 0)) {
    return null;
  }

  return [...new Set(value)];
}

/** Keeps valid times for lessons that are still marked complete. Ignores anything else. */
function readLessonTimes(
  value: unknown,
  lessonIds: readonly string[],
): Readonly<Record<string, IsoDateTime>> | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const times: Record<string, IsoDateTime> = {};
  for (const lessonId of lessonIds) {
    const at = value[lessonId];
    if (typeof at !== "string" || Number.isNaN(Date.parse(at))) {
      continue;
    }
    times[lessonId] = at;
  }

  return Object.keys(times).length > 0 ? times : undefined;
}

function readModuleProgress(value: unknown): ModuleProgress | null {
  if (!isRecord(value)) {
    return null;
  }

  const moduleId = readString(value.moduleId);
  const completedLessonIds = readLessonIds(value.completedLessonIds);
  if (!moduleId || !completedLessonIds) {
    return null;
  }

  const moduleProgress: ModuleProgress = { moduleId, completedLessonIds };
  const lessonCompletedAt = readLessonTimes(value.lessonCompletedAt, completedLessonIds);
  const quizAttemptId = readString(value.quizAttemptId);
  const scenarioCompletedAt = readString(value.scenarioCompletedAt);
  const completedAt = readString(value.completedAt);

  if (lessonCompletedAt) {
    moduleProgress.lessonCompletedAt = lessonCompletedAt;
  }
  if (quizAttemptId) {
    moduleProgress.quizAttemptId = quizAttemptId;
  }
  if (scenarioCompletedAt) {
    moduleProgress.scenarioCompletedAt = scenarioCompletedAt;
  }
  if (completedAt) {
    moduleProgress.completedAt = completedAt;
  }

  return moduleProgress;
}

function readBadge(value: unknown): EarnedBadge | null {
  if (!isRecord(value)) {
    return null;
  }

  const badgeId = readString(value.badgeId);
  const earnedAt = readString(value.earnedAt);
  if (!badgeId || !earnedAt) {
    return null;
  }

  return { badgeId, earnedAt };
}

function readProgress(value: unknown): Progress | null {
  if (!isRecord(value)) {
    return null;
  }

  const participantId = readString(value.participantId);
  const updatedAt = readString(value.updatedAt);
  if (!participantId || !updatedAt || !Array.isArray(value.modules) || !Array.isArray(value.earnedBadges)) {
    return null;
  }

  const modules = value.modules.map(readModuleProgress);
  const earnedBadges = value.earnedBadges.map(readBadge);
  if (modules.some((item) => item === null) || earnedBadges.some((item) => item === null)) {
    return null;
  }

  const progress: Progress = {
    participantId,
    modules: modules.filter((item): item is ModuleProgress => item !== null),
    earnedBadges: earnedBadges.filter((item): item is EarnedBadge => item !== null),
    updatedAt,
  };
  const mergedFromParticipantId = readString(value.mergedFromParticipantId);
  if (mergedFromParticipantId) {
    progress.mergedFromParticipantId = mergedFromParticipantId;
  }

  return progress;
}

function readAnswer(value: unknown): QuizAnswer | null {
  if (!isRecord(value)) {
    return null;
  }

  const questionId = readString(value.questionId);
  const selectedOptionId = readString(value.selectedOptionId);
  if (!questionId || !selectedOptionId || typeof value.correct !== "boolean") {
    return null;
  }

  return { questionId, selectedOptionId, correct: value.correct };
}

function isWholeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function readQuizAttempt(value: unknown): QuizAttempt | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = readString(value.id);
  const participantId = readString(value.participantId);
  const submittedAt = readString(value.submittedAt);
  if (!id || !participantId || !submittedAt || Number.isNaN(Date.parse(submittedAt))) {
    return null;
  }
  if (!isWholeNumber(value.correctCount) || !isWholeNumber(value.questionCount) || !Array.isArray(value.answers)) {
    return null;
  }

  const answers = value.answers.map(readAnswer);
  if (answers.some((answer) => answer === null)) {
    return null;
  }

  const base = {
    id,
    participantId,
    answers: answers.filter((answer): answer is QuizAnswer => answer !== null),
    correctCount: value.correctCount,
    questionCount: value.questionCount,
    submittedAt,
  };

  if (value.type === "practice") {
    const moduleId = readString(value.moduleId);
    if (!moduleId) {
      return null;
    }

    return { ...base, type: "practice", moduleId };
  }

  if (value.type === "pre" || value.type === "post") {
    return { ...base, type: value.type };
  }

  return null;
}

function readParticipant(value: unknown): ParticipantRecord | null {
  if (!isRecord(value) || !Array.isArray(value.quizAttempts)) {
    return null;
  }

  const progress = readProgress(value.progress);
  if (!progress) {
    return null;
  }

  const quizAttempts = value.quizAttempts.map(readQuizAttempt);
  if (quizAttempts.some((attempt) => attempt === null)) {
    return null;
  }

  return {
    progress,
    quizAttempts: quizAttempts.filter((attempt): attempt is QuizAttempt => attempt !== null),
  };
}

function parseFile(value: unknown): ProgressFile {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.byParticipantId)) {
    return emptyFile();
  }

  const byParticipantId: Record<string, ParticipantRecord> = {};
  for (const [participantId, record] of Object.entries(value.byParticipantId)) {
    const participant = readParticipant(record);
    if (participant && participant.progress.participantId === participantId) {
      byParticipantId[participantId] = participant;
    }
  }

  return { version: 1, byParticipantId };
}

function parseJson(raw: string): unknown {
  return JSON.parse(raw) as unknown;
}

function upsertModule(
  modules: readonly ModuleProgress[],
  nextModule: ModuleProgress,
): readonly ModuleProgress[] {
  const index = modules.findIndex((item) => item.moduleId === nextModule.moduleId);
  if (index === -1) {
    return [...modules, nextModule];
  }

  const next = modules.slice();
  next[index] = nextModule;
  return next;
}

function applyModuleCompletion(courseModule: Module, current: ModuleProgress): ModuleProgress {
  const completedIds = new Set(current.completedLessonIds);
  const allLessonsDone =
    courseModule.lessons.length > 0 &&
    courseModule.lessons.every((lesson) => completedIds.has(lesson.id));
  const complete =
    allLessonsDone &&
    typeof current.quizAttemptId === "string" &&
    typeof current.scenarioCompletedAt === "string";

  if (complete) {
    return {
      ...current,
      completedAt: current.completedAt ?? now(),
    };
  }

  return {
    moduleId: current.moduleId,
    completedLessonIds: current.completedLessonIds,
    ...(current.lessonCompletedAt ? { lessonCompletedAt: current.lessonCompletedAt } : {}),
    ...(current.quizAttemptId ? { quizAttemptId: current.quizAttemptId } : {}),
    ...(current.scenarioCompletedAt ? { scenarioCompletedAt: current.scenarioCompletedAt } : {}),
  };
}

function latestPracticeAttemptId(
  attempts: readonly QuizAttempt[],
  moduleId: string,
): string | undefined {
  let latest: QuizAttempt | undefined;
  for (const attempt of attempts) {
    if (attempt.type !== "practice" || attempt.moduleId !== moduleId) {
      continue;
    }
    if (!latest || attempt.submittedAt > latest.submittedAt) {
      latest = attempt;
    }
  }

  return latest?.id;
}

function toPercentage(completed: number, total: number): number {
  if (total <= 0) {
    return 0;
  }

  return Math.round((completed / total) * 100);
}

function summarise(
  participantId: string,
  catalogue: readonly Module[],
  progress: Progress,
): OverallProgress {
  const savedByModule = new Map(progress.modules.map((item) => [item.moduleId, item]));
  const modules: ModuleProgressStatus[] = catalogue.map((courseModule) => {
    const saved = savedByModule.get(courseModule.id);
    const completedIds = new Set(saved?.completedLessonIds ?? []);
    const completedLessonCount = courseModule.lessons.filter((lesson) =>
      completedIds.has(lesson.id),
    ).length;
    const quizCompleted = Boolean(saved?.quizAttemptId);
    const scenarioCompleted = Boolean(saved?.scenarioCompletedAt);
    const completed =
      courseModule.lessons.length > 0 &&
      completedLessonCount === courseModule.lessons.length &&
      quizCompleted &&
      scenarioCompleted;

    return {
      moduleId: courseModule.id,
      lessonCount: courseModule.lessons.length,
      completedLessonCount,
      quizCompleted,
      scenarioCompleted,
      completed,
    };
  });

  const lessonCount = modules.reduce((sum, item) => sum + item.lessonCount, 0);
  const completedLessonCount = modules.reduce((sum, item) => sum + item.completedLessonCount, 0);
  const quizCount = modules.length;
  const completedQuizCount = modules.filter((item) => item.quizCompleted).length;
  const scenarioCount = modules.length;
  const completedScenarioCount = modules.filter((item) => item.scenarioCompleted).length;

  return {
    participantId,
    modules,
    lessonCount,
    completedLessonCount,
    quizCount,
    completedQuizCount,
    scenarioCount,
    completedScenarioCount,
    moduleCount: modules.length,
    completedModuleCount: modules.filter((item) => item.completed).length,
    percentage: toPercentage(
      completedLessonCount + completedQuizCount + completedScenarioCount,
      lessonCount + quizCount + scenarioCount,
    ),
  };
}

function assertQuizAttempt(attempt: QuizAttempt): void {
  assertParticipantId(attempt.participantId);
  if (attempt.id.trim().length === 0) {
    throw new Error("A quiz attempt id is required.");
  }
  if (Number.isNaN(Date.parse(attempt.submittedAt))) {
    throw new Error("Quiz attempt submittedAt must be a date-time.");
  }
  if (attempt.questionCount !== attempt.answers.length) {
    throw new Error("Quiz attempt questionCount does not match its answers.");
  }
  if (attempt.questionCount === 0) {
    throw new Error("Quiz attempt needs at least one answer.");
  }

  const correctCount = attempt.answers.filter((answer) => answer.correct).length;
  if (correctCount !== attempt.correctCount) {
    throw new Error("Quiz attempt correctCount does not match its answers.");
  }
  if (
    attempt.answers.some(
      (answer) => answer.questionId.length === 0 || answer.selectedOptionId.length === 0,
    )
  ) {
    throw new Error("Quiz attempt answers need a question and a selected option.");
  }
}

function earlierTime(left?: string, right?: string): string | undefined {
  if (left && right) {
    return left < right ? left : right;
  }

  return left ?? right;
}

function unionLessonTimes(
  left: Readonly<Record<string, IsoDateTime>> | undefined,
  right: Readonly<Record<string, IsoDateTime>> | undefined,
  lessonIds: readonly string[],
): Readonly<Record<string, IsoDateTime>> | undefined {
  const times: Record<string, IsoDateTime> = {};
  for (const lessonId of lessonIds) {
    const at = earlierTime(left?.[lessonId], right?.[lessonId]);
    if (at) {
      times[lessonId] = at;
    }
  }

  return Object.keys(times).length > 0 ? times : undefined;
}

function unionBadges(left: readonly EarnedBadge[], right: readonly EarnedBadge[]): readonly EarnedBadge[] {
  const byId = new Map<string, EarnedBadge>();
  for (const badge of [...left, ...right]) {
    const existing = byId.get(badge.badgeId);
    if (!existing || badge.earnedAt < existing.earnedAt) {
      byId.set(badge.badgeId, badge);
    }
  }

  return [...byId.values()];
}

function guestRecordHasWork(record: ParticipantRecord): boolean {
  if (record.quizAttempts.length > 0 || record.progress.earnedBadges.length > 0) {
    return true;
  }

  return record.progress.modules.some(
    (item) =>
      item.completedLessonIds.length > 0 ||
      Boolean(item.quizAttemptId) ||
      Boolean(item.scenarioCompletedAt),
  );
}

function unionAttempts(
  accountAttempts: readonly QuizAttempt[],
  guestAttempts: readonly QuizAttempt[],
  participantId: string,
): QuizAttempt[] {
  const byId = new Map<string, QuizAttempt>();
  for (const attempt of guestAttempts) {
    byId.set(attempt.id, { ...attempt, participantId });
  }
  for (const attempt of accountAttempts) {
    byId.set(attempt.id, { ...attempt, participantId });
  }

  return [...byId.values()];
}

function unionModuleProgress(
  accountModule: ModuleProgress | undefined,
  guestModule: ModuleProgress,
  attempts: readonly QuizAttempt[],
  catalogue: readonly Module[],
): ModuleProgress {
  const completedLessonIds = [
    ...new Set([...(accountModule?.completedLessonIds ?? []), ...guestModule.completedLessonIds]),
  ];
  const lessonCompletedAt = unionLessonTimes(
    accountModule?.lessonCompletedAt,
    guestModule.lessonCompletedAt,
    completedLessonIds,
  );
  const scenarioCompletedAt = earlierTime(
    accountModule?.scenarioCompletedAt,
    guestModule.scenarioCompletedAt,
  );
  const completedAt = earlierTime(accountModule?.completedAt, guestModule.completedAt);
  const quizAttemptId =
    latestPracticeAttemptId(attempts, guestModule.moduleId) ??
    accountModule?.quizAttemptId ??
    guestModule.quizAttemptId;
  const drafted: ModuleProgress = {
    moduleId: guestModule.moduleId,
    completedLessonIds,
    ...(lessonCompletedAt ? { lessonCompletedAt } : {}),
    ...(quizAttemptId ? { quizAttemptId } : {}),
    ...(scenarioCompletedAt ? { scenarioCompletedAt } : {}),
    ...(completedAt ? { completedAt } : {}),
  };
  const courseModule = catalogue.find((item) => item.id === guestModule.moduleId);
  return courseModule ? applyModuleCompletion(courseModule, drafted) : drafted;
}

function combineParticipantRecords(
  account: ParticipantRecord,
  guest: ParticipantRecord,
  accountParticipantId: string,
  guestParticipantId: string,
  catalogue: readonly Module[],
): ParticipantRecord {
  const quizAttempts = unionAttempts(
    account.quizAttempts,
    guest.quizAttempts,
    accountParticipantId,
  );
  const moduleIds = [
    ...new Set([
      ...account.progress.modules.map((item) => item.moduleId),
      ...guest.progress.modules.map((item) => item.moduleId),
    ]),
  ];
  const accountByModule = new Map(account.progress.modules.map((item) => [item.moduleId, item]));
  const guestByModule = new Map(guest.progress.modules.map((item) => [item.moduleId, item]));
  const modules = moduleIds.map((moduleId) => {
    const accountModule = accountByModule.get(moduleId);
    const guestModule = guestByModule.get(moduleId);
    if (!guestModule) {
      if (!accountModule) {
        throw new Error("Module progress could not be merged.");
      }
      return accountModule;
    }

    return unionModuleProgress(accountModule, guestModule, quizAttempts, catalogue);
  });
  const guestHadWork = guestRecordHasWork(guest);
  const mergedFromParticipantId =
    account.progress.mergedFromParticipantId ?? (guestHadWork ? guestParticipantId : undefined);
  const progress: Progress = {
    participantId: accountParticipantId,
    ...(mergedFromParticipantId ? { mergedFromParticipantId } : {}),
    modules,
    earnedBadges: unionBadges(account.progress.earnedBadges, guest.progress.earnedBadges),
    updatedAt: now(),
  };

  return { progress, quizAttempts };
}

/**
 * Guest progress in localStorage.
 * Reads return an empty record during server rendering. Writes wait until the browser.
 * Pass a storage adapter in tests; the app uses localStorage when it is available.
 */
export function createLocalProgressService(
  content: ContentService,
  storage: StorageSource = "browser",
): ProgressService {
  let writeQueue = Promise.resolve();

  function resolveStorage(): KeyValueStorage | null {
    return storage === "browser" ? browserStorage() : storage;
  }

  function loadFile(): ProgressFile {
    const current = resolveStorage();
    if (!current) {
      return emptyFile();
    }

    let raw: string | null;
    try {
      raw = current.getItem(STORAGE_KEY);
    } catch {
      return emptyFile();
    }
    if (!raw) {
      return emptyFile();
    }

    try {
      return parseFile(parseJson(raw));
    } catch {
      return emptyFile();
    }
  }

  function writeFile(file: ProgressFile): void {
    const current = resolveStorage();
    if (!current) {
      throw new Error("Progress can only be saved in the browser.");
    }

    try {
      current.setItem(STORAGE_KEY, JSON.stringify(file));
    } catch {
      throw new Error("Progress could not be saved in this browser.");
    }
  }

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const result = writeQueue.then(task, task);
    writeQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  function participantRecord(file: ProgressFile, participantId: string): ParticipantRecord {
    return (
      file.byParticipantId[participantId] ?? {
        progress: emptyProgress(participantId),
        quizAttempts: [],
      }
    );
  }

  async function withAwards(
    progress: Progress,
    quizAttempts: readonly QuizAttempt[],
    at: IsoDateTime,
  ): Promise<Progress> {
    const catalogue = await content.getModules();
    return awardBadges(progress, quizAttempts, catalogue, at);
  }

  function saveParticipant(
    file: ProgressFile,
    progress: Progress,
    quizAttempts: readonly QuizAttempt[],
  ): void {
    writeFile({
      version: 1,
      byParticipantId: {
        ...file.byParticipantId,
        [progress.participantId]: { progress, quizAttempts },
      },
    });
  }

  return {
    getProgress(participantId) {
      return enqueue(async () => {
        assertParticipantId(participantId);
        const file = loadFile();
        const stored = file.byParticipantId[participantId];
        if (!stored) {
          return emptyProgress(participantId);
        }

        const progress = await withAwards(stored.progress, stored.quizAttempts, now());
        if (progress !== stored.progress) {
          saveParticipant(file, progress, stored.quizAttempts);
        }
        return progress;
      });
    },

    getQuizAttempts(participantId) {
      return enqueue(async () => {
        assertParticipantId(participantId);
        return participantRecord(loadFile(), participantId).quizAttempts;
      });
    },

    markLessonComplete(participantId, moduleId, lessonId) {
      return enqueue(async () => {
        assertParticipantId(participantId);
        const courseModule = await content.getModule(moduleId);
        if (!courseModule) {
          throw new Error(`Unknown module: ${moduleId}`);
        }
        if (!courseModule.lessons.some((lesson) => lesson.id === lessonId)) {
          throw new Error(`Unknown lesson: ${lessonId}`);
        }

        const file = loadFile();
        const record = participantRecord(file, participantId);
        const current = record.progress.modules.find((item) => item.moduleId === moduleId) ?? {
          moduleId,
          completedLessonIds: [],
        };
        if (current.completedLessonIds.includes(lessonId)) {
          return record.progress;
        }

        const recordedAt = now();
        const nextModule = applyModuleCompletion(courseModule, {
          ...current,
          completedLessonIds: [...current.completedLessonIds, lessonId],
          lessonCompletedAt: {
            ...current.lessonCompletedAt,
            [lessonId]: recordedAt,
          },
        });
        const drafted: Progress = {
          ...record.progress,
          modules: upsertModule(record.progress.modules, nextModule),
          updatedAt: recordedAt,
        };
        const progress = await withAwards(drafted, record.quizAttempts, recordedAt);
        saveParticipant(file, progress, record.quizAttempts);
        return progress;
      });
    },

    recordQuizAttempt(attempt) {
      return enqueue(async () => {
        assertQuizAttempt(attempt);
        if (attempt.type === "practice") {
          const courseModule = await content.getModule(attempt.moduleId);
          if (!courseModule) {
            throw new Error(`Unknown module: ${attempt.moduleId}`);
          }
        }

        const file = loadFile();
        const record = participantRecord(file, attempt.participantId);
        const index = record.quizAttempts.findIndex((item) => item.id === attempt.id);
        const quizAttempts = record.quizAttempts.slice();
        if (index === -1) {
          quizAttempts.push(attempt);
        } else {
          quizAttempts[index] = attempt;
        }

        let modules = record.progress.modules;
        if (attempt.type === "practice") {
          const courseModule = await content.getModule(attempt.moduleId);
          if (!courseModule) {
            throw new Error(`Unknown module: ${attempt.moduleId}`);
          }
          const current = modules.find((item) => item.moduleId === attempt.moduleId) ?? {
            moduleId: attempt.moduleId,
            completedLessonIds: [],
          };
          const nextModule = applyModuleCompletion(courseModule, {
            ...current,
            quizAttemptId: latestPracticeAttemptId(quizAttempts, attempt.moduleId),
          });
          modules = upsertModule(modules, nextModule);
        }

        const recordedAt = now();
        const drafted: Progress = {
          ...record.progress,
          modules,
          updatedAt: recordedAt,
        };
        const progress = await withAwards(drafted, quizAttempts, recordedAt);
        saveParticipant(file, progress, quizAttempts);
        return progress;
      });
    },

    markScenarioComplete(participantId, moduleId) {
      return enqueue(async () => {
        assertParticipantId(participantId);
        const courseModule = await content.getModule(moduleId);
        if (!courseModule) {
          throw new Error(`Unknown module: ${moduleId}`);
        }

        const file = loadFile();
        const record = participantRecord(file, participantId);
        const current = record.progress.modules.find((item) => item.moduleId === moduleId) ?? {
          moduleId,
          completedLessonIds: [],
        };
        if (current.scenarioCompletedAt) {
          return record.progress;
        }

        const recordedAt = now();
        const nextModule = applyModuleCompletion(courseModule, {
          ...current,
          scenarioCompletedAt: recordedAt,
        });
        const drafted: Progress = {
          ...record.progress,
          modules: upsertModule(record.progress.modules, nextModule),
          updatedAt: recordedAt,
        };
        const progress = await withAwards(drafted, record.quizAttempts, recordedAt);
        saveParticipant(file, progress, record.quizAttempts);
        return progress;
      });
    },

    getOverallProgress(participantId) {
      return enqueue(async () => {
        assertParticipantId(participantId);
        const catalogue = await content.getModules();
        const progress = participantRecord(loadFile(), participantId).progress;
        return summarise(participantId, catalogue, progress);
      });
    },

    mergeGuestProgress(guestParticipantId, accountParticipantId) {
      return enqueue(async () => {
        assertParticipantId(guestParticipantId);
        assertParticipantId(accountParticipantId);
        const file = loadFile();
        if (
          guestParticipantId === accountParticipantId ||
          !guestParticipantId.startsWith("guest-")
        ) {
          return participantRecord(file, accountParticipantId).progress;
        }

        const guest = file.byParticipantId[guestParticipantId];
        if (!guest || !guestRecordHasWork(guest)) {
          if (guest) {
            const byParticipantId = { ...file.byParticipantId };
            delete byParticipantId[guestParticipantId];
            writeFile({ version: 1, byParticipantId });
          }
          reassignLocalAssessmentParticipant(
            guestParticipantId,
            accountParticipantId,
            storage,
          );
          reassignLocalSurveyParticipant(guestParticipantId, accountParticipantId, storage);
          return participantRecord(loadFile(), accountParticipantId).progress;
        }

        const catalogue = await content.getModules();
        const combined = combineParticipantRecords(
          participantRecord(file, accountParticipantId),
          guest,
          accountParticipantId,
          guestParticipantId,
          catalogue,
        );
        const recordedAt = now();
        const progress = awardBadges(
          combined.progress,
          combined.quizAttempts,
          catalogue,
          recordedAt,
        );
        const byParticipantId = { ...file.byParticipantId };
        delete byParticipantId[guestParticipantId];
        byParticipantId[accountParticipantId] = { progress, quizAttempts: combined.quizAttempts };
        writeFile({ version: 1, byParticipantId });
        reassignLocalAssessmentParticipant(guestParticipantId, accountParticipantId, storage);
        reassignLocalSurveyParticipant(guestParticipantId, accountParticipantId, storage);
        return progress;
      });
    },
  };
}
