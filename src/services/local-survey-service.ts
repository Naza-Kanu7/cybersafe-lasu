import { surveyCommentMaxLength } from "@/data/survey";
import { isSusItems, susScore } from "@/lib/sus-score";
import { createLocalAssessmentService } from "@/services/local-assessment-service";
import type { RecordSurveyInput, SurveyService } from "@/services/survey-service";
import { browserStorage, type KeyValueStorage } from "@/services/storage";
import type { IsoDateTime } from "@/types/common";
import type { SusItems, SusResponse, SurveyComments } from "@/types/survey";

const STORAGE_KEY = "cybersafe-lasu.survey.v1";

type StorageSource = KeyValueStorage | "browser";

type SurveyFile = {
  version: 1;
  byParticipantId: Record<string, SusResponse>;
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

function readComment(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > surveyCommentMaxLength) {
    return null;
  }

  return trimmed;
}

function readComments(value: unknown): SurveyComments | null {
  if (!isRecord(value)) {
    return null;
  }

  const useful = readComment(value.useful);
  const difficult = readComment(value.difficult);
  const improve = readComment(value.improve);
  if (!useful || !difficult || !improve) {
    return null;
  }

  return { useful, difficult, improve };
}

function readItems(value: unknown): SusItems | null {
  if (!isSusItems(value)) {
    return null;
  }

  return [
    value[0],
    value[1],
    value[2],
    value[3],
    value[4],
    value[5],
    value[6],
    value[7],
    value[8],
    value[9],
  ];
}

function readResponse(value: unknown, participantId: string): SusResponse | null {
  if (!isRecord(value)) {
    return null;
  }

  const items = readItems(value.items);
  const comments = readComments(value.comments);
  const submittedAt = readDateTime(value.submittedAt);
  if (
    !items ||
    !comments ||
    !submittedAt ||
    value.participantId !== participantId ||
    value.score !== susScore(items)
  ) {
    return null;
  }

  return {
    participantId,
    items,
    score: susScore(items),
    comments,
    submittedAt,
  };
}

function emptyFile(): SurveyFile {
  return { version: 1, byParticipantId: {} };
}

function parseFile(value: unknown): SurveyFile {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.byParticipantId)) {
    return emptyFile();
  }

  const byParticipantId: Record<string, SusResponse> = {};
  for (const [participantId, response] of Object.entries(value.byParticipantId)) {
    const parsed = readResponse(response, participantId);
    if (parsed) {
      byParticipantId[participantId] = parsed;
    }
  }

  return { version: 1, byParticipantId };
}

function parseJson(raw: string): unknown {
  return JSON.parse(raw) as unknown;
}

function resolveStorage(storage: StorageSource): KeyValueStorage | null {
  return storage === "browser" ? browserStorage() : storage;
}

function loadSurveyFile(storage: StorageSource): SurveyFile {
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

function saveSurveyFile(storage: StorageSource, file: SurveyFile): void {
  const current = resolveStorage(storage);
  if (!current) {
    throw new Error("Feedback can only be saved in the browser.");
  }

  try {
    current.setItem(STORAGE_KEY, JSON.stringify(file));
  } catch {
    throw new Error("Feedback could not be saved in this browser.");
  }
}

function retarget(response: SusResponse, participantId: string): SusResponse {
  return {
    participantId,
    items: response.items,
    score: response.score,
    comments: { ...response.comments },
    submittedAt: response.submittedAt,
  };
}

function assertComment(value: string, label: string): string {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new Error(`${label} needs a short answer.`);
  }
  if (trimmed.length > surveyCommentMaxLength) {
    throw new Error(`${label} must be ${surveyCommentMaxLength} characters or fewer.`);
  }

  return trimmed;
}

function assertInput(input: RecordSurveyInput): SurveyComments {
  if (!isSusItems(input.items)) {
    throw new Error("The survey needs 10 ratings from 1 to 5.");
  }

  return {
    useful: assertComment(input.comments.useful, "The first comment"),
    difficult: assertComment(input.comments.difficult, "The second comment"),
    improve: assertComment(input.comments.improve, "The third comment"),
  };
}

/**
 * Moves a guest survey onto an account id.
 * Called from progress merge. The account response is kept when both exist.
 * No-op when the guest has no survey.
 */
export function reassignLocalSurveyParticipant(
  fromParticipantId: string,
  toParticipantId: string,
  storage: StorageSource = "browser",
): void {
  if (fromParticipantId === toParticipantId || !fromParticipantId.startsWith("guest-")) {
    return;
  }

  const file = loadSurveyFile(storage);
  const source = file.byParticipantId[fromParticipantId];
  if (!source) {
    return;
  }

  const target = file.byParticipantId[toParticipantId] ?? null;
  const byParticipantId = { ...file.byParticipantId };
  delete byParticipantId[fromParticipantId];
  byParticipantId[toParticipantId] = retarget(target ?? source, toParticipantId);
  saveSurveyFile(storage, { version: 1, byParticipantId });
}

/**
 * SUS responses in localStorage, under the current anonymous participant id.
 * Reads return nothing during server rendering. Writes wait until the browser.
 * Pass a storage adapter in tests; the app uses localStorage when it is available.
 */
export function createLocalSurveyService(storage: StorageSource = "browser"): SurveyService {
  const assessment = createLocalAssessmentService(storage);
  let writeQueue = Promise.resolve();

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const result = writeQueue.then(task, task);
    writeQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  async function currentParticipantId(): Promise<string | null> {
    const participation = await assessment.getCurrentParticipation();
    if (!participation?.consent.accepted) {
      return null;
    }

    return participation.participantId;
  }

  return {
    getCurrentResponse() {
      return enqueue(async () => {
        const participantId = await currentParticipantId();
        if (!participantId) {
          return null;
        }

        return loadSurveyFile(storage).byParticipantId[participantId] ?? null;
      });
    },

    recordResponse(input) {
      return enqueue(async () => {
        const comments = assertInput(input);
        const participantId = await currentParticipantId();
        if (!participantId) {
          throw new Error("Agree to take part before saving feedback.");
        }

        const file = loadSurveyFile(storage);

        const existing = file.byParticipantId[participantId];
        if (existing) {
          return existing;
        }

        const items = readItems(input.items);
        if (!items) {
          throw new Error("The survey needs 10 ratings from 1 to 5.");
        }

        const response: SusResponse = {
          participantId,
          items,
          score: susScore(items),
          comments,
          submittedAt: now(),
        };

        saveSurveyFile(storage, {
          version: 1,
          byParticipantId: {
            ...file.byParticipantId,
            [participantId]: response,
          },
        });
        return response;
      });
    },
  };
}
