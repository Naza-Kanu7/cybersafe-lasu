import { demoAdminAccount } from "@/data/admin";
import { authFieldErrors } from "@/data/auth";
import {
  accountPasswordProblem,
  isFullName,
  isEmailAddress,
  isMatricNumber,
  normalizeFullName,
  normalizeEmail,
  normalizeMatric,
} from "@/lib/account-credentials";
import type { AuthService, RegisterInput } from "@/services/auth-service";
import { readGuestParticipantId, replaceGuestParticipantId } from "@/services/guest-session";
import type { ProgressService } from "@/services/progress-service";
import { browserStorage, type KeyValueStorage } from "@/services/storage";
import type { IsoDateTime } from "@/types/common";
import type { User, UserRole } from "@/types/user";

/**
 * TEMPORARY mock account store.
 * Users live in localStorage until the NestJS API replaces this service.
 * Passwords are salted SHA-256 digests for the mock only. The API will hash them on the server.
 */
const USERS_KEY = "cybersafe-lasu.auth.users.v1";
const SESSION_KEY = "cybersafe-lasu.auth.session.v1";

const TEMPORARY_AUTH_NOTICE =
  "Temporary mock account store. Passwords are salted SHA-256 hashes in this browser until the NestJS API replaces this service.";

type StorageSource = KeyValueStorage | "browser";

type StoredUser = {
  id: string;
  name: string;
  email: string;
  matricNumber: string;
  role: UserRole;
  participantId: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: IsoDateTime;
};

type UsersFile = {
  temporary: true;
  notice: string;
  version: 1;
  users: readonly StoredUser[];
};

type SessionFile = {
  temporary: true;
  version: 1;
  userId: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0) {
    return null;
  }

  return value;
}

function isRole(value: unknown): value is UserRole {
  return value === "student" || value === "admin";
}

function isHex(value: string, length: number): boolean {
  return value.length === length && /^[0-9a-f]+$/i.test(value);
}

function emptyUsers(): UsersFile {
  return { temporary: true, notice: TEMPORARY_AUTH_NOTICE, version: 1, users: [] };
}

function createId(prefix: "account" | "user"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function bytesToHex(bytes: Uint8Array): string {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function createSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

/** Temporary stand-in. The NestJS API will use a server-side password hash. */
async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return bytesToHex(new Uint8Array(digest));
}

function hashesMatch(left: string, right: string): boolean {
  if (left.length !== right.length) {
    return false;
  }

  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return mismatch === 0;
}

function readStoredUser(value: unknown): StoredUser | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = readString(value.id);
  const name = readString(value.name);
  const email = readString(value.email);
  const matricNumber = readString(value.matricNumber);
  const participantId = readString(value.participantId);
  const passwordSalt = readString(value.passwordSalt);
  const passwordHash = readString(value.passwordHash);
  const createdAt = readString(value.createdAt);
  if (
    !id ||
    !name ||
    !email ||
    !matricNumber ||
    !participantId ||
    !passwordSalt ||
    !passwordHash ||
    !createdAt ||
    !isRole(value.role) ||
    !isHex(passwordSalt, 32) ||
    !isHex(passwordHash, 64) ||
    Number.isNaN(Date.parse(createdAt)) ||
    !isFullName(name) ||
    !isEmailAddress(email) ||
    !isMatricNumber(matricNumber)
  ) {
    return null;
  }

  return {
    id,
    name,
    email: normalizeEmail(email),
    matricNumber: normalizeMatric(matricNumber),
    role: value.role,
    participantId,
    passwordSalt: passwordSalt.toLowerCase(),
    passwordHash: passwordHash.toLowerCase(),
    createdAt,
  };
}

function parseUsers(value: unknown): UsersFile {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.users)) {
    return emptyUsers();
  }

  return {
    temporary: true,
    notice: TEMPORARY_AUTH_NOTICE,
    version: 1,
    users: value.users
      .map(readStoredUser)
      .filter((user): user is StoredUser => user !== null),
  };
}

function parseSession(value: unknown): SessionFile | null {
  if (!isRecord(value) || value.version !== 1 || value.temporary !== true) {
    return null;
  }

  const userId = readString(value.userId);
  return userId ? { temporary: true, version: 1, userId } : null;
}

function parseJson(raw: string): unknown {
  return JSON.parse(raw) as unknown;
}

function toUser(user: StoredUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    matricNumber: user.matricNumber,
    role: user.role,
    participantId: user.participantId,
  };
}

function assertRegister(input: RegisterInput): void {
  if (!isFullName(input.name)) {
    throw new Error(authFieldErrors.name);
  }
  if (!isEmailAddress(input.email)) {
    throw new Error(authFieldErrors.email);
  }
  if (!isMatricNumber(input.matricNumber)) {
    throw new Error(authFieldErrors.matric);
  }

  const passwordProblem = accountPasswordProblem(input.password, input.matricNumber);
  if (passwordProblem) {
    throw new Error(passwordProblem);
  }
}

/**
 * Moves a guest- id onto the account the first time this browser signs in,
 * and whenever later guest work is still sitting under a guest- id.
 * Account ids are never copied onto a different account.
 */
async function attachGuestProgress(progress: ProgressService, user: User): Promise<void> {
  const guestId = readGuestParticipantId();
  if (guestId && guestId !== user.participantId && guestId.startsWith("guest-")) {
    try {
      await progress.mergeGuestProgress(guestId, user.participantId);
    } catch {
      throw new Error(authFieldErrors.guestMerge);
    }
  }

  if (readGuestParticipantId() !== user.participantId) {
    replaceGuestParticipantId(user.participantId);
  }
}

/**
 * Accounts and the current session in localStorage.
 * Pass a storage adapter in tests; the app uses localStorage when it is available.
 * Reads return no user during server rendering.
 */
export function createLocalAuthService(
  progress: ProgressService,
  storage: StorageSource = "browser",
): AuthService {
  let writeQueue = Promise.resolve();

  function resolveStorage(): KeyValueStorage | null {
    return storage === "browser" ? browserStorage() : storage;
  }

  function readRaw(key: string): string | null {
    const current = resolveStorage();
    if (!current) {
      return null;
    }

    try {
      return current.getItem(key);
    } catch {
      return null;
    }
  }

  function writeRaw(key: string, value: string): void {
    const current = resolveStorage();
    if (!current) {
      throw new Error(authFieldErrors.storage);
    }

    try {
      current.setItem(key, value);
    } catch {
      throw new Error(authFieldErrors.storage);
    }
  }

  function loadUsers(): UsersFile {
    const raw = readRaw(USERS_KEY);
    if (!raw) {
      return emptyUsers();
    }

    try {
      return parseUsers(parseJson(raw));
    } catch {
      return emptyUsers();
    }
  }

  /**
   * Adds the demonstration admin the first time this browser reads accounts.
   * A failed seed leaves student login working.
   */
  async function loadUsersReady(): Promise<UsersFile> {
    const file = loadUsers();
    if (!resolveStorage()) {
      return file;
    }
    if (
      file.users.some(
        (user) =>
          user.email === demoAdminAccount.email || user.matricNumber === demoAdminAccount.matricNumber,
      )
    ) {
      return file;
    }

    try {
      const passwordSalt = createSalt();
      const stored: StoredUser = {
        id: file.users.some((user) => user.id === "account-demo-admin")
          ? createId("account")
          : "account-demo-admin",
        name: demoAdminAccount.name,
        email: demoAdminAccount.email,
        matricNumber: demoAdminAccount.matricNumber,
        role: "admin",
        participantId: file.users.some((user) => user.participantId === "user-demo-admin")
          ? createId("user")
          : "user-demo-admin",
        passwordSalt,
        passwordHash: await hashPassword(demoAdminAccount.password, passwordSalt),
        createdAt: "2026-11-01T08:00:00.000Z",
      };
      const next: UsersFile = { ...file, users: [...file.users, stored] };
      writeUsers(next);
      return next;
    } catch {
      return file;
    }
  }

  function loadSession(): SessionFile | null {
    const raw = readRaw(SESSION_KEY);
    if (!raw) {
      return null;
    }

    try {
      return parseSession(parseJson(raw));
    } catch {
      return null;
    }
  }

  function writeUsers(file: UsersFile): void {
    writeRaw(
      USERS_KEY,
      JSON.stringify({
        temporary: true,
        notice: TEMPORARY_AUTH_NOTICE,
        version: 1,
        users: file.users,
      }),
    );
  }

  function writeSession(userId: string): void {
    const session: SessionFile = { temporary: true, version: 1, userId };
    writeRaw(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession(): void {
    const current = resolveStorage();
    if (!current) {
      return;
    }

    try {
      current.removeItem(SESSION_KEY);
    } catch {
      throw new Error(authFieldErrors.storage);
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

  async function requireSignedIn(): Promise<{ file: UsersFile; index: number; user: StoredUser }> {
    const session = loadSession();
    const file = await loadUsersReady();
    const index = session ? file.users.findIndex((user) => user.id === session.userId) : -1;
    const user = index >= 0 ? file.users[index] : undefined;
    if (!session || !user) {
      if (session) {
        clearSession();
      }
      throw new Error(authFieldErrors.signedOut);
    }

    return { file, index, user };
  }

  return {
    register(input) {
      return enqueue(async () => {
        assertRegister(input);
        const email = normalizeEmail(input.email);
        const matricNumber = normalizeMatric(input.matricNumber);
        const file = await loadUsersReady();
        if (file.users.some((user) => user.email === email)) {
          throw new Error(authFieldErrors.emailTaken);
        }
        if (file.users.some((user) => user.matricNumber === matricNumber)) {
          throw new Error(authFieldErrors.matricTaken);
        }

        const passwordSalt = createSalt();
        const stored: StoredUser = {
          id: createId("account"),
          name: normalizeFullName(input.name),
          email,
          matricNumber,
          role: "student",
          participantId: createId("user"),
          passwordSalt,
          passwordHash: await hashPassword(input.password, passwordSalt),
          createdAt: new Date().toISOString(),
        };

        writeUsers({ ...file, users: [...file.users, stored] });
        writeSession(stored.id);
        const user = toUser(stored);
        try {
          await attachGuestProgress(progress, user);
        } catch (error) {
          clearSession();
          throw error instanceof Error ? error : new Error(authFieldErrors.guestMerge);
        }
        return user;
      });
    },

    login(input) {
      return enqueue(async () => {
        const email = normalizeEmail(input.email);
        const password = input.password;
        const file = await loadUsersReady();
        const stored = isEmailAddress(email)
          ? file.users.find((user) => user.email === email)
          : undefined;
        const salt = stored?.passwordSalt ?? "00000000000000000000000000000000";
        const actual = stored?.passwordHash ?? "";
        const hash = await hashPassword(password, salt);
        if (!stored || password.length === 0 || !hashesMatch(hash, actual)) {
          throw new Error(authFieldErrors.loginFailed);
        }

        writeSession(stored.id);
        const user = toUser(stored);
        try {
          await attachGuestProgress(progress, user);
        } catch (error) {
          clearSession();
          throw error instanceof Error ? error : new Error(authFieldErrors.guestMerge);
        }
        return user;
      });
    },

    logout() {
      return enqueue(async () => {
        clearSession();
      });
    },

    getCurrentUser() {
      return enqueue(async () => {
        const session = loadSession();
        if (!session) {
          if (resolveStorage()) {
            await loadUsersReady();
          }
          return null;
        }

        const stored = (await loadUsersReady()).users.find((user) => user.id === session.userId);
        if (!stored) {
          clearSession();
          return null;
        }

        const user = toUser(stored);
        try {
          await attachGuestProgress(progress, user);
        } catch {
          return user;
        }
        return user;
      });
    },

    updateProfile(input) {
      return enqueue(async () => {
        if (!isFullName(input.name)) {
          throw new Error(authFieldErrors.name);
        }
        if (!isMatricNumber(input.matricNumber)) {
          throw new Error(authFieldErrors.matric);
        }

        const { file, index, user } = await requireSignedIn();
        const name = normalizeFullName(input.name);
        const matricNumber = normalizeMatric(input.matricNumber);
        if (
          file.users.some(
            (stored, storedIndex) => storedIndex !== index && stored.matricNumber === matricNumber,
          )
        ) {
          throw new Error(authFieldErrors.matricTaken);
        }

        const users = file.users.slice();
        const next: StoredUser = { ...user, name, matricNumber };
        users[index] = next;
        writeUsers({ ...file, users });
        return toUser(next);
      });
    },

    changePassword(input) {
      return enqueue(async () => {
        const { file, index, user } = await requireSignedIn();
        const currentHash = await hashPassword(input.currentPassword, user.passwordSalt);
        if (input.currentPassword.length === 0 || !hashesMatch(currentHash, user.passwordHash)) {
          throw new Error(authFieldErrors.currentPassword);
        }

        const problem = accountPasswordProblem(input.newPassword, user.matricNumber);
        if (problem) {
          throw new Error(problem);
        }

        const reusedHash = await hashPassword(input.newPassword, user.passwordSalt);
        if (hashesMatch(reusedHash, user.passwordHash)) {
          throw new Error(authFieldErrors.passwordUnchanged);
        }

        const passwordSalt = createSalt();
        const users = file.users.slice();
        users[index] = {
          ...user,
          passwordSalt,
          passwordHash: await hashPassword(input.newPassword, passwordSalt),
        };
        writeUsers({ ...file, users });
      });
    },

    requestPasswordReset(input) {
      return enqueue(async () => {
        if (!isEmailAddress(input.email)) {
          throw new Error(authFieldErrors.email);
        }
        // Mock flow: a valid email is enough. No message is sent and no password changes.
      });
    },
  };
}
