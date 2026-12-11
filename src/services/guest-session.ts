import { browserStorage } from "@/services/storage";

const STORAGE_KEY = "cybersafe-lasu.guest.v1";

function createGuestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `guest-${crypto.randomUUID()}`;
  }

  return `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Guest id already stored in this browser, without creating one.
 * Server rendering and a first visit both return null.
 */
export function readGuestParticipantId(): string | null {
  const storage = browserStorage();
  if (!storage) {
    return null;
  }

  try {
    const existing = storage.getItem(STORAGE_KEY)?.trim() ?? "";
    return existing.length > 0 ? existing : null;
  } catch {
    return null;
  }
}

/**
 * Remembers an anonymous id when this browser does not have one yet.
 * An id that progress is already using is left in place.
 */
export function bindGuestParticipantId(participantId: string): void {
  if (participantId.trim().length === 0) {
    throw new Error("A participant id is required.");
  }
  if (readGuestParticipantId()) {
    return;
  }

  const storage = browserStorage();
  if (!storage) {
    throw new Error("Guest progress is only available in the browser.");
  }

  try {
    storage.setItem(STORAGE_KEY, participantId);
  } catch {
    throw new Error("Guest progress could not be saved in this browser.");
  }
}

/**
 * Points this browser at an account after guest progress has been merged.
 * Later lesson saves then share the account's study id.
 */
export function replaceGuestParticipantId(participantId: string): void {
  if (participantId.trim().length === 0) {
    throw new Error("A participant id is required.");
  }

  const storage = browserStorage();
  if (!storage) {
    throw new Error("Guest progress is only available in the browser.");
  }

  try {
    storage.setItem(STORAGE_KEY, participantId);
  } catch {
    throw new Error("Guest progress could not be saved in this browser.");
  }
}

/**
 * Drops the active study id on logout so the next guest does not write onto an account.
 * Saved progress stays under the account id until that student logs in again.
 */
export function clearGuestParticipantId(): void {
  const storage = browserStorage();
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // The session is still cleared. The next visit can start a new guest id.
  }
}

/**
 * Stable guest participant id for this browser.
 * Progress, consent, and assessments share it until an account can take over.
 * Server rendering has no storage, so this is only called from the browser.
 */
export function ensureGuestParticipantId(): string {
  const storage = browserStorage();
  if (!storage) {
    throw new Error("Guest progress is only available in the browser.");
  }

  try {
    const existing = storage.getItem(STORAGE_KEY)?.trim() ?? "";
    if (existing.length > 0) {
      return existing;
    }

    const id = createGuestId();
    storage.setItem(STORAGE_KEY, id);
    return id;
  } catch {
    throw new Error("Guest progress could not be saved in this browser.");
  }
}
