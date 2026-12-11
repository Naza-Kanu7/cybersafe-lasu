import { consentNotice } from "@/data/consent";
import {
  isFacultyLabel,
  isMainDevice,
  isStudyLevel,
} from "@/data/participant-profile";
import { quizPercentage } from "@/lib/quiz-score";
import type {
  AssessmentService,
  Participation,
  ParticipationInput,
  RecordAssessmentResultInput,
} from "@/services/assessment-service";
import {
  bindGuestParticipantId,
  ensureGuestParticipantId,
  readGuestParticipantId,
} from "@/services/guest-session";
import { browserStorage, type KeyValueStorage } from "@/services/storage";
import type { AssessmentPhase, AssessmentResult, ModuleScore } from "@/types/assessment";
import type { IsoDateTime } from "@/types/common";
import type { Consent, ParticipantProfile } from "@/types/participant";

const STORAGE_KEY = "cybersafe-lasu.assessment.v1";

type StorageSource = KeyValueStorage | "browser";

type StoredResults = {
  pre: AssessmentResult | null;
  post: AssessmentResult | null;
};

type StoredSlot = {
  participation: Participation | null;
  results: StoredResults;
};

/**
 * One slot per study id, so a guest and an account on this browser do not share consent.
 * Version 1 files (a single participant) are read and rewritten as version 2 on the next save.
 */
type AssessmentFile = {
  version: 2;
  byParticipantId: Record<string, StoredSlot>;
};

function now(): IsoDateTime {
  return new Date().toISOString();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0) {
    return null;
  }

  return value;
}

function readDateTime(value: unknown): IsoDateTime | null {
  const text = readString(value);
  if (!text || Number.isNaN(Date.parse(text))) {
    return null;
  }

  return text;
}

function emptyResults(): StoredResults {
  return { pre: null, post: null };
}

function emptySlot(): StoredSlot {
  return { participation: null, results: emptyResults() };
}

function emptyFile(): AssessmentFile {
  return { version: 2, byParticipantId: {} };
}

function isWholeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function createResultId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `result-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function readConsent(value: unknown, participantId: string): Consent | null {
  if (!isRecord(value)) {
    return null;
  }

  const noticeVersion = readString(value.noticeVersion);
  const recordedAt = readDateTime(value.recordedAt);
  if (
    value.participantId !== participantId ||
    value.accepted !== true ||
    !noticeVersion ||
    !recordedAt
  ) {
    return null;
  }

  return {
    participantId,
    noticeVersion,
    accepted: true,
    recordedAt,
  };
}

function readProfile(value: unknown, participantId: string): ParticipantProfile | null {
  if (!isRecord(value)) {
    return null;
  }

  const faculty = readString(value.faculty);
  const level = readString(value.level);
  const mainDevice = readString(value.mainDevice);
  const updatedAt = readDateTime(value.updatedAt);
  if (
    value.participantId !== participantId ||
    !faculty ||
    !isFacultyLabel(faculty) ||
    !level ||
    !isStudyLevel(level) ||
    typeof value.priorTraining !== "boolean" ||
    !mainDevice ||
    !isMainDevice(mainDevice) ||
    !updatedAt
  ) {
    return null;
  }

  return {
    participantId,
    faculty,
    level,
    priorTraining: value.priorTraining,
    mainDevice,
    updatedAt,
  };
}

function readParticipation(value: unknown, participantId: string): Participation | null {
  if (!isRecord(value) || value.participantId !== participantId) {
    return null;
  }

  const consent = readConsent(value.consent, participantId);
  const profile = readProfile(value.profile, participantId);
  if (!consent || !profile) {
    return null;
  }

  return { participantId, consent, profile };
}

function readModuleScore(value: unknown): ModuleScore | null {
  if (!isRecord(value)) {
    return null;
  }

  const moduleId = readString(value.moduleId);
  if (
    !moduleId ||
    !isWholeNumber(value.correctCount) ||
    !isWholeNumber(value.questionCount) ||
    value.questionCount === 0 ||
    value.correctCount > value.questionCount
  ) {
    return null;
  }

  return {
    moduleId,
    correctCount: value.correctCount,
    questionCount: value.questionCount,
  };
}

function readAssessmentResult(
  value: unknown,
  participantId: string,
  phase: AssessmentPhase,
): AssessmentResult | null {
  if (!isRecord(value) || !Array.isArray(value.byModule)) {
    return null;
  }

  const id = readString(value.id);
  const attemptId = readString(value.attemptId);
  const completedAt = readDateTime(value.completedAt);
  if (
    !id ||
    !attemptId ||
    !completedAt ||
    value.participantId !== participantId ||
    value.phase !== phase ||
    !isWholeNumber(value.correctCount) ||
    !isWholeNumber(value.questionCount) ||
    value.questionCount === 0 ||
    value.correctCount > value.questionCount ||
    !isWholeNumber(value.percentage) ||
    value.percentage > 100 ||
    value.percentage !== quizPercentage(value.correctCount, value.questionCount)
  ) {
    return null;
  }

  const byModule = value.byModule.map(readModuleScore);
  if (byModule.some((score) => score === null)) {
    return null;
  }

  const scores = byModule.filter((score): score is ModuleScore => score !== null);
  const moduleIds = new Set(scores.map((score) => score.moduleId));
  const questionCount = scores.reduce((sum, score) => sum + score.questionCount, 0);
  const correctCount = scores.reduce((sum, score) => sum + score.correctCount, 0);
  if (moduleIds.size !== scores.length || questionCount !== value.questionCount || correctCount !== value.correctCount) {
    return null;
  }

  return {
    id,
    participantId,
    phase,
    attemptId,
    correctCount: value.correctCount,
    questionCount: value.questionCount,
    percentage: value.percentage,
    byModule: scores,
    completedAt,
  };
}

function readResults(value: unknown, participantId: string): StoredResults {
  if (!isRecord(value)) {
    return emptyResults();
  }

  return {
    pre: readAssessmentResult(value.pre, participantId, "pre"),
    post: readAssessmentResult(value.post, participantId, "post"),
  };
}

function readSlot(value: unknown, participantId: string): StoredSlot | null {
  if (!isRecord(value)) {
    return null;
  }

  const participation =
    value.participation == null ? null : readParticipation(value.participation, participantId);
  const results = readResults(value.results, participantId);
  if (!participation && !results.pre && !results.post) {
    return null;
  }

  return { participation, results };
}

function parseFile(value: unknown): AssessmentFile {
  if (!isRecord(value)) {
    return emptyFile();
  }

  if (value.version === 2 && isRecord(value.byParticipantId)) {
    const byParticipantId: Record<string, StoredSlot> = {};
    for (const [participantId, slot] of Object.entries(value.byParticipantId)) {
      const parsed = readSlot(slot, participantId);
      if (parsed) {
        byParticipantId[participantId] = parsed;
      }
    }

    return { version: 2, byParticipantId };
  }

  if (value.version !== 1) {
    return emptyFile();
  }

  const participantId = readString(value.participantId);
  if (!participantId) {
    return emptyFile();
  }

  const slot = readSlot(
    { participation: value.participation, results: value.results },
    participantId,
  );
  if (!slot) {
    return emptyFile();
  }

  return { version: 2, byParticipantId: { [participantId]: slot } };
}

function retargetSlot(slot: StoredSlot, participantId: string): StoredSlot {
  const retargetResult = (result: AssessmentResult | null): AssessmentResult | null =>
    result ? { ...result, participantId } : null;

  return {
    participation: slot.participation
      ? {
          participantId,
          consent: { ...slot.participation.consent, participantId },
          profile: { ...slot.participation.profile, participantId },
        }
      : null,
    results: {
      pre: retargetResult(slot.results.pre),
      post: retargetResult(slot.results.post),
    },
  };
}

function laterResult(
  left: AssessmentResult | null,
  right: AssessmentResult | null,
): AssessmentResult | null {
  if (!left) {
    return right;
  }
  if (!right) {
    return left;
  }

  return left.completedAt >= right.completedAt ? left : right;
}

/** Keeps an account's existing consent and pre-test. Fills gaps from the guest slot. */
function combineSlots(account: StoredSlot, guest: StoredSlot, participantId: string): StoredSlot {
  const kept = retargetSlot(account, participantId);
  const moved = retargetSlot(guest, participantId);
  return {
    participation: kept.participation ?? moved.participation,
    results: {
      pre: kept.results.pre ?? moved.results.pre,
      post: laterResult(kept.results.post, moved.results.post),
    },
  };
}

function resolveStorage(storage: StorageSource): KeyValueStorage | null {
  return storage === "browser" ? browserStorage() : storage;
}

function loadAssessmentFile(storage: StorageSource): AssessmentFile {
  const current = resolveStorage(storage);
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

function saveAssessmentFile(storage: StorageSource, file: AssessmentFile): void {
  const current = resolveStorage(storage);
  if (!current) {
    throw new Error("Assessments can only be saved in the browser.");
  }

  try {
    current.setItem(STORAGE_KEY, JSON.stringify(file));
  } catch {
    throw new Error("Assessments could not be saved in this browser.");
  }
}

/**
 * Guest ids can be restored when this browser has only that one record.
 * An account id is not restored after logout, so the next guest does not inherit it.
 */
function recoverableGuestId(file: AssessmentFile): string | null {
  const ids = Object.keys(file.byParticipantId);
  if (ids.length !== 1) {
    return null;
  }

  const only = ids[0];
  return only?.startsWith("guest-") ? only : null;
}

function resolveParticipantId(file: AssessmentFile): string | null {
  return readGuestParticipantId() ?? recoverableGuestId(file);
}

/**
 * Moves consent and pre/post scores from a guest id onto an account id.
 * Called from progress merge. No-op when the guest has no assessment record.
 */
export function reassignLocalAssessmentParticipant(
  fromParticipantId: string,
  toParticipantId: string,
  storage: StorageSource = "browser",
): void {
  if (fromParticipantId === toParticipantId || !fromParticipantId.startsWith("guest-")) {
    return;
  }

  const file = loadAssessmentFile(storage);
  const source = file.byParticipantId[fromParticipantId];
  if (!source) {
    return;
  }

  const target = file.byParticipantId[toParticipantId] ?? emptySlot();
  const byParticipantId = { ...file.byParticipantId };
  delete byParticipantId[fromParticipantId];
  byParticipantId[toParticipantId] = combineSlots(target, source, toParticipantId);
  saveAssessmentFile(storage, { version: 2, byParticipantId });
}

function parseJson(raw: string): unknown {
  return JSON.parse(raw) as unknown;
}

function assertResultInput(input: RecordAssessmentResultInput): void {
  if (input.attemptId.trim().length === 0) {
    throw new Error("An attempt id is required.");
  }
  if (!isWholeNumber(input.correctCount) || !isWholeNumber(input.questionCount)) {
    throw new Error("Assessment scores must be whole numbers.");
  }
  if (input.questionCount === 0) {
    throw new Error("Assessment needs at least one question.");
  }
  if (input.correctCount > input.questionCount) {
    throw new Error("Correct count cannot exceed the number of questions.");
  }

  const seen = new Set<string>();
  let questionCount = 0;
  let correctCount = 0;
  for (const score of input.byModule) {
    if (score.moduleId.trim().length === 0) {
      throw new Error("Each module score needs a module id.");
    }
    if (seen.has(score.moduleId)) {
      throw new Error("Module scores must be unique.");
    }
    seen.add(score.moduleId);
    if (
      !isWholeNumber(score.correctCount) ||
      !isWholeNumber(score.questionCount) ||
      score.questionCount === 0 ||
      score.correctCount > score.questionCount
    ) {
      throw new Error("Each module score needs a valid question count.");
    }
    questionCount += score.questionCount;
    correctCount += score.correctCount;
  }

  if (questionCount !== input.questionCount || correctCount !== input.correctCount) {
    throw new Error("Module scores do not match the assessment total.");
  }
}

function assertInput(input: ParticipationInput): void {
  if (input.noticeVersion !== consentNotice.version) {
    throw new Error("This consent notice is out of date. Refresh the page and read it again.");
  }
  if (!isStudyLevel(input.level)) {
    throw new Error("Select a level.");
  }
  if (!isFacultyLabel(input.faculty)) {
    throw new Error("Select a faculty.");
  }
  if (typeof input.priorTraining !== "boolean") {
    throw new Error("Say whether you have had cybersecurity training before.");
  }
  if (!isMainDevice(input.mainDevice)) {
    throw new Error("Select the device you use most.");
  }
}

function rememberParticipant(participantId: string): void {
  try {
    bindGuestParticipantId(participantId);
  } catch {
    // Consent can still be read. A later visit can attach progress to this id.
  }
}

/**
 * Consent, profile, and pre/post results in localStorage, under one anonymous participant id.
 * Reads return nothing during server rendering. Writes wait until the browser.
 * Pass a storage adapter in tests; the app uses localStorage when it is available.
 */
export function createLocalAssessmentService(
  storage: StorageSource = "browser",
): AssessmentService {
  let writeQueue = Promise.resolve();

  function resolveStorage(): KeyValueStorage | null {
    return storage === "browser" ? browserStorage() : storage;
  }

  function loadFile(): AssessmentFile {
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

  function writeFile(file: AssessmentFile): void {
    const current = resolveStorage();
    if (!current) {
      throw new Error("Assessments can only be saved in the browser.");
    }

    try {
      current.setItem(STORAGE_KEY, JSON.stringify(file));
    } catch {
      throw new Error("Assessments could not be saved in this browser.");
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

  function saveSlot(file: AssessmentFile, participantId: string, slot: StoredSlot): void {
    writeFile({
      version: 2,
      byParticipantId: {
        ...file.byParticipantId,
        [participantId]: slot,
      },
    });
  }

  function activeParticipantId(file: AssessmentFile): string | null {
    const participantId = resolveParticipantId(file);
    if (participantId && !readGuestParticipantId()) {
      rememberParticipant(participantId);
    }

    return participantId;
  }

  return {
    getCurrentParticipation() {
      return enqueue(async () => {
        const file = loadFile();
        const participantId = activeParticipantId(file);
        if (!participantId) {
          return null;
        }

        return file.byParticipantId[participantId]?.participation ?? null;
      });
    },

    recordParticipation(input) {
      return enqueue(async () => {
        assertInput(input);
        const file = loadFile();
        const resolved = resolveParticipantId(file);
        const participantId = resolved ?? ensureGuestParticipantId();
        if (!readGuestParticipantId()) {
          rememberParticipant(participantId);
        }

        const slot = file.byParticipantId[participantId] ?? emptySlot();
        if (slot.participation) {
          return slot.participation;
        }

        const recordedAt = now();
        const participation: Participation = {
          participantId,
          consent: {
            participantId,
            noticeVersion: input.noticeVersion,
            accepted: true,
            recordedAt,
          },
          profile: {
            participantId,
            faculty: input.faculty,
            level: input.level,
            priorTraining: input.priorTraining,
            mainDevice: input.mainDevice,
            updatedAt: recordedAt,
          },
        };

        saveSlot(file, participantId, { participation, results: slot.results });
        rememberParticipant(participantId);
        return participation;
      });
    },

    getResult(phase) {
      return enqueue(async () => {
        const file = loadFile();
        const participantId = activeParticipantId(file);
        if (!participantId) {
          return null;
        }

        const slot = file.byParticipantId[participantId];
        if (!slot?.participation) {
          return null;
        }

        return slot.results[phase];
      });
    },

    recordResult(input) {
      return enqueue(async () => {
        assertResultInput(input);
        const file = loadFile();
        const participantId = resolveParticipantId(file);
        const slot = participantId ? file.byParticipantId[participantId] : undefined;
        if (!participantId || !slot?.participation) {
          throw new Error("Agree to take part before saving an assessment.");
        }

        if (input.phase === "pre" && slot.results.pre) {
          return slot.results.pre;
        }

        const result: AssessmentResult = {
          id: createResultId(),
          participantId,
          phase: input.phase,
          attemptId: input.attemptId,
          correctCount: input.correctCount,
          questionCount: input.questionCount,
          percentage: quizPercentage(input.correctCount, input.questionCount),
          byModule: input.byModule.map((score) => ({
            moduleId: score.moduleId,
            correctCount: score.correctCount,
            questionCount: score.questionCount,
          })),
          completedAt: now(),
        };

        saveSlot(file, participantId, {
          participation: slot.participation,
          results: {
            pre: input.phase === "pre" ? result : slot.results.pre,
            post: input.phase === "post" ? result : slot.results.post,
          },
        });
        return result;
      });
    },
  };
}
