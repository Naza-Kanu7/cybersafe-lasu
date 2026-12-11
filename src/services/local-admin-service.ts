import {
  assessmentResultsCsv as buildAssessmentCsv,
  buildAdminOverview,
  surveyResponsesCsv as buildSurveyCsv,
} from "@/lib/admin-analytics";
import {
  adminContentStorageKey,
  assertLessonDraft,
  assertModuleDraft,
  buildLesson,
  buildModule,
  catalogueContent,
  contentFieldErrors,
  contentRoundTripOk,
  lessonsIn,
  parseContentFile,
  serializeContentFile,
  sortLessons,
  sortModules,
  sortScenarios,
  type ContentSnapshot,
  type LessonDraft,
  type ModuleDraft,
} from "@/lib/admin-content";
import {
  adminModuleIds,
  assertQuestionDraft,
  buildQuestion,
  catalogueQuestions,
  questionFieldErrors,
  readStoredQuestion,
} from "@/lib/admin-questions";
import { parseScenarioJson } from "@/lib/scenario-json";
import type { AdminService, QuestionDraft } from "@/services/admin-service";
import type { AuthService } from "@/services/auth-service";
import { browserStorage, type KeyValueStorage } from "@/services/storage";
import type { Module } from "@/types/module";
import type { Question } from "@/types/question";
import type { Scenario } from "@/types/scenario";

const QUESTIONS_KEY = "cybersafe-lasu.admin.questions.v1";
const ADMIN_ONLY = "Sign in with an administrator account to use this area.";

type StorageSource = KeyValueStorage | "browser";

type QuestionFile = {
  version: 1;
  questions: Question[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseJson(raw: string): unknown {
  return JSON.parse(raw) as unknown;
}

function resolveStorage(storage: StorageSource): KeyValueStorage | null {
  return storage === "browser" ? browserStorage() : storage;
}

function readQuestionFile(storage: StorageSource): Question[] | null {
  const current = resolveStorage(storage);
  if (!current) {
    return null;
  }

  let raw: string | null;
  try {
    raw = current.getItem(QUESTIONS_KEY);
  } catch {
    return null;
  }
  if (!raw) {
    return null;
  }

  try {
    const value = parseJson(raw);
    if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.questions)) {
      return null;
    }

    return value.questions.flatMap((question) => {
      const parsed = readStoredQuestion(question, adminModuleIds);
      return parsed ? [parsed] : [];
    });
  } catch {
    return null;
  }
}

function readContentFile(storage: StorageSource): ContentSnapshot | null {
  const current = resolveStorage(storage);
  if (!current) {
    return null;
  }

  let raw: string | null;
  try {
    raw = current.getItem(adminContentStorageKey);
  } catch {
    return null;
  }
  if (!raw) {
    return null;
  }

  try {
    return parseContentFile(parseJson(raw));
  } catch {
    return null;
  }
}

function writeContentFile(storage: StorageSource, snapshot: ContentSnapshot): void {
  const current = resolveStorage(storage);
  if (!current) {
    throw new Error("Content can only be saved in the browser.");
  }
  if (!contentRoundTripOk(snapshot)) {
    throw new Error(contentFieldErrors.save);
  }

  try {
    current.setItem(adminContentStorageKey, serializeContentFile(snapshot));
  } catch {
    throw new Error("Content could not be saved in this browser.");
  }
}

function writeQuestionFile(storage: StorageSource, questions: readonly Question[]): void {
  const current = resolveStorage(storage);
  if (!current) {
    throw new Error("Questions can only be saved in the browser.");
  }

  const file: QuestionFile = { version: 1, questions: [...questions] };
  try {
    current.setItem(QUESTIONS_KEY, JSON.stringify(file));
  } catch {
    throw new Error("Questions could not be saved in this browser.");
  }
}

function createQuestionId(existing: readonly Question[]): string {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `custom-${crypto.randomUUID()}`
        : `custom-${Date.now().toString(36)}-${attempt}-${Math.random().toString(36).slice(2, 10)}`;
    if (!existing.some((question) => question.id === id)) {
      return id;
    }
  }

  throw new Error("A new question id could not be created.");
}

/**
 * Mock admin data.
 * Analytics and CSV exports read the fixed cohort. Question and content edits stay in localStorage,
 * starting from the course catalogue the first time a record is saved.
 * Pass a storage adapter in tests; the app uses localStorage when it is available.
 */
export function createLocalAdminService(
  auth: AuthService,
  storage: StorageSource = "browser",
): AdminService {
  let writeQueue = Promise.resolve();

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const result = writeQueue.then(task, task);
    writeQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  async function requireAdmin(): Promise<void> {
    const user = await auth.getCurrentUser();
    if (!user || user.role !== "admin") {
      throw new Error(ADMIN_ONLY);
    }
  }

  function currentQuestions(): Question[] {
    return readQuestionFile(storage) ?? catalogueQuestions();
  }

  function currentContent(): ContentSnapshot {
    return readContentFile(storage) ?? catalogueContent();
  }

  function requireModule(snapshot: ContentSnapshot, moduleId: string): Module {
    const courseModule = snapshot.modules.find((item) => item.id === moduleId);
    if (!courseModule) {
      throw new Error(contentFieldErrors.missingModule);
    }
    return courseModule;
  }

  function scenarioFromJson(
    snapshot: ContentSnapshot,
    raw: string,
    lockedId?: string,
  ): Scenario {
    const parsed = parseScenarioJson(raw, {
      moduleIds: snapshot.modules.map((courseModule) => courseModule.id),
      takenIds: snapshot.scenarios
        .filter((scenario) => scenario.id !== lockedId)
        .map((scenario) => scenario.id),
      lockedId,
    });
    if (!parsed.ok) {
      throw new Error(parsed.issues[0] ?? "The scenario JSON is not valid.");
    }
    return parsed.scenario;
  }

  function draftContext(questions: readonly Question[], editingId: string | null) {
    return { moduleIds: adminModuleIds, questions, editingId };
  }

  return {
    getOverview() {
      return enqueue(async () => {
        await requireAdmin();
        return buildAdminOverview();
      });
    },

    listQuestions() {
      return enqueue(async () => {
        await requireAdmin();
        return currentQuestions();
      });
    },

    createQuestion(input: QuestionDraft) {
      return enqueue(async () => {
        await requireAdmin();
        const questions = currentQuestions();
        assertQuestionDraft(input, draftContext(questions, null));
        const question = buildQuestion(createQuestionId(questions), input);
        writeQuestionFile(storage, [...questions, question]);
        return question;
      });
    },

    updateQuestion(id, input) {
      return enqueue(async () => {
        await requireAdmin();
        const questions = currentQuestions();
        const index = questions.findIndex((question) => question.id === id);
        if (index < 0) {
          throw new Error(questionFieldErrors.missing);
        }

        assertQuestionDraft(input, draftContext(questions, id));
        const question = buildQuestion(id, input);
        const next = questions.slice();
        next[index] = question;
        writeQuestionFile(storage, next);
        return question;
      });
    },

    deleteQuestion(id) {
      return enqueue(async () => {
        await requireAdmin();
        const questions = currentQuestions();
        if (!questions.some((question) => question.id === id)) {
          throw new Error(questionFieldErrors.missing);
        }

        writeQuestionFile(
          storage,
          questions.filter((question) => question.id !== id),
        );
      });
    },

    listModules() {
      return enqueue(async () => {
        await requireAdmin();
        return sortModules(currentContent().modules);
      });
    },

    createModule(input: ModuleDraft) {
      return enqueue(async () => {
        await requireAdmin();
        const snapshot = currentContent();
        assertModuleDraft(input, { modules: snapshot.modules, editingId: null });
        const created = buildModule(input, []);
        writeContentFile(storage, {
          modules: [...snapshot.modules, created],
          scenarios: snapshot.scenarios,
        });
        return created;
      });
    },

    updateModule(id, input) {
      return enqueue(async () => {
        await requireAdmin();
        const snapshot = currentContent();
        const index = snapshot.modules.findIndex((courseModule) => courseModule.id === id);
        if (index < 0) {
          throw new Error(contentFieldErrors.missingModule);
        }
        assertModuleDraft(input, { modules: snapshot.modules, editingId: id });
        const current = snapshot.modules[index];
        if (!current) {
          throw new Error(contentFieldErrors.missingModule);
        }
        const updated = buildModule(input, current.lessons);
        const modules = snapshot.modules.slice();
        modules[index] = updated;
        writeContentFile(storage, { modules, scenarios: snapshot.scenarios });
        return updated;
      });
    },

    deleteModule(id) {
      return enqueue(async () => {
        await requireAdmin();
        const snapshot = currentContent();
        if (!snapshot.modules.some((courseModule) => courseModule.id === id)) {
          throw new Error(contentFieldErrors.missingModule);
        }
        writeContentFile(storage, {
          modules: snapshot.modules.filter((courseModule) => courseModule.id !== id),
          scenarios: snapshot.scenarios.filter((scenario) => scenario.moduleId !== id),
        });
      });
    },

    listLessons(moduleId) {
      return enqueue(async () => {
        await requireAdmin();
        const courseModule = requireModule(currentContent(), moduleId);
        return sortLessons(courseModule.lessons);
      });
    },

    createLesson(input: LessonDraft) {
      return enqueue(async () => {
        await requireAdmin();
        const snapshot = currentContent();
        assertLessonDraft(input, {
          modules: snapshot.modules,
          lessons: lessonsIn(snapshot.modules),
          editingId: null,
        });
        const lesson = buildLesson(input);
        const modules = snapshot.modules.map((courseModule) =>
          courseModule.id === lesson.moduleId
            ? { ...courseModule, lessons: [...courseModule.lessons, lesson] }
            : courseModule,
        );
        writeContentFile(storage, { modules, scenarios: snapshot.scenarios });
        return lesson;
      });
    },

    updateLesson(id, input) {
      return enqueue(async () => {
        await requireAdmin();
        const snapshot = currentContent();
        if (!lessonsIn(snapshot.modules).some((lesson) => lesson.id === id)) {
          throw new Error(contentFieldErrors.missingLesson);
        }
        assertLessonDraft(input, {
          modules: snapshot.modules,
          lessons: lessonsIn(snapshot.modules),
          editingId: id,
        });
        const lesson = buildLesson(input);
        const modules = snapshot.modules.map((courseModule) => ({
          ...courseModule,
          lessons: [
            ...courseModule.lessons.filter((item) => item.id !== id),
            ...(courseModule.id === lesson.moduleId ? [lesson] : []),
          ],
        }));
        writeContentFile(storage, { modules, scenarios: snapshot.scenarios });
        return lesson;
      });
    },

    deleteLesson(id) {
      return enqueue(async () => {
        await requireAdmin();
        const snapshot = currentContent();
        if (!lessonsIn(snapshot.modules).some((lesson) => lesson.id === id)) {
          throw new Error(contentFieldErrors.missingLesson);
        }
        const modules = snapshot.modules.map((courseModule) => ({
          ...courseModule,
          lessons: courseModule.lessons.filter((lesson) => lesson.id !== id),
        }));
        writeContentFile(storage, { modules, scenarios: snapshot.scenarios });
      });
    },

    listScenarios(moduleId) {
      return enqueue(async () => {
        await requireAdmin();
        const snapshot = currentContent();
        requireModule(snapshot, moduleId);
        return sortScenarios(snapshot.scenarios.filter((scenario) => scenario.moduleId === moduleId));
      });
    },

    createScenario(scenarioJson: string) {
      return enqueue(async () => {
        await requireAdmin();
        const snapshot = currentContent();
        const scenario = scenarioFromJson(snapshot, scenarioJson);
        writeContentFile(storage, {
          modules: snapshot.modules,
          scenarios: [...snapshot.scenarios, scenario],
        });
        return scenario;
      });
    },

    updateScenario(id, scenarioJson) {
      return enqueue(async () => {
        await requireAdmin();
        const snapshot = currentContent();
        const index = snapshot.scenarios.findIndex((scenario) => scenario.id === id);
        if (index < 0) {
          throw new Error(contentFieldErrors.missingScenario);
        }
        const scenario = scenarioFromJson(snapshot, scenarioJson, id);
        const scenarios = snapshot.scenarios.slice();
        scenarios[index] = scenario;
        writeContentFile(storage, { modules: snapshot.modules, scenarios });
        return scenario;
      });
    },

    deleteScenario(id) {
      return enqueue(async () => {
        await requireAdmin();
        const snapshot = currentContent();
        if (!snapshot.scenarios.some((scenario) => scenario.id === id)) {
          throw new Error(contentFieldErrors.missingScenario);
        }
        writeContentFile(storage, {
          modules: snapshot.modules,
          scenarios: snapshot.scenarios.filter((scenario) => scenario.id !== id),
        });
      });
    },

    assessmentResultsCsv() {
      return enqueue(async () => {
        await requireAdmin();
        return buildAssessmentCsv();
      });
    },

    surveyResponsesCsv() {
      return enqueue(async () => {
        await requireAdmin();
        return buildSurveyCsv();
      });
    },
  };
}
