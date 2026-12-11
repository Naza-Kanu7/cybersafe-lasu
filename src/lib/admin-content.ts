import { modules as catalogueModules } from "@/data/modules";
import {
  passwordHygieneScenarios,
  phishingScenarios,
  safeAiUsageScenarios,
  socialEngineeringScenarios,
  spotAiScamScenarios,
} from "@/data/scenarios";
import { parseScenarioValue } from "@/lib/scenario-json";
import type { Lesson } from "@/types/lesson";
import type { Module, ModuleIcon, ModuleKind } from "@/types/module";
import type { Scenario } from "@/types/scenario";

export const adminContentStorageKey = "cybersafe-lasu.admin.content.v1";

export const contentLimits = {
  id: 60,
  title: 160,
  description: 600,
  label: 40,
  lesson: 20_000,
  orderMax: 99,
  minutesMax: 90,
} as const;

export const contentFieldErrors = {
  slug: "Use lowercase letters, numbers, and hyphens, with at least 3 characters.",
  id: "Enter an id.",
  idTaken: "Another item already uses that id.",
  idLocked: "The id cannot be changed.",
  title: "Enter a title.",
  titleLong: `The title must be ${contentLimits.title} characters or fewer.`,
  description: "Enter a short description.",
  descriptionLong: `The description must be ${contentLimits.description} characters or fewer.`,
  label: "Enter the short label.",
  labelLong: `The label must be ${contentLimits.label} characters or fewer.`,
  kind: "Choose core or mini.",
  icon: "Choose an icon.",
  order: `Enter a position from 1 to ${contentLimits.orderMax}.`,
  orderTaken: "Another item already uses that position.",
  module: "Choose a module.",
  minutes: `Enter the minutes as a whole number from 1 to ${contentLimits.minutesMax}.`,
  content: "Enter the lesson text.",
  contentLong: `The lesson text must be ${contentLimits.lesson} characters or fewer.`,
  missingModule: "That module is no longer in the list.",
  missingLesson: "That lesson is no longer in the list.",
  missingScenario: "That scenario is no longer in the list.",
  save: "Content could not be saved because it did not match the course fields.",
} as const;

const moduleKinds = ["core", "mini"] as const;
const moduleIcons = ["mail", "key", "shield", "lock", "bot"] as const;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const wholeNumberPattern = /^[1-9]\d*$/;

export type ModuleDraft = {
  id: string;
  title: string;
  description: string;
  kind: ModuleKind;
  label: string;
  icon: ModuleIcon;
  order: number;
};

export type LessonDraft = {
  id: string;
  moduleId: string;
  order: number;
  title: string;
  estimatedMinutes: number;
  content: string;
};

/** Form and storage share these string fields. Numbers stay text until they pass. */
export type ModuleDraftShape = {
  id: string;
  title: string;
  description: string;
  kind: string;
  label: string;
  icon: string;
  order: string;
};

export type LessonDraftShape = {
  id: string;
  moduleId: string;
  order: string;
  title: string;
  estimatedMinutes: string;
  content: string;
};

export type ContentIssuePath =
  | "id"
  | "title"
  | "description"
  | "kind"
  | "label"
  | "icon"
  | "order"
  | "moduleId"
  | "estimatedMinutes"
  | "content";

export type ContentIssue = {
  path: ContentIssuePath;
  message: string;
};

export type ContentSnapshot = {
  modules: Module[];
  scenarios: Scenario[];
};

type ModuleRef = {
  id: string;
  order: number;
};

type LessonRef = {
  id: string;
  moduleId: string;
  order: number;
};

type ContentFile = {
  version: 1;
  modules: unknown[];
  scenarios: unknown[];
};

const catalogueScenarios: readonly Scenario[] = [
  ...phishingScenarios,
  ...passwordHygieneScenarios,
  ...safeAiUsageScenarios,
  ...socialEngineeringScenarios,
  ...spotAiScamScenarios,
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isModuleKind(value: string): value is ModuleKind {
  return moduleKinds.some((kind) => kind === value);
}

export function isModuleIcon(value: string): value is ModuleIcon {
  return moduleIcons.some((icon) => icon === value);
}

function push(issues: ContentIssue[], path: ContentIssuePath, message: string) {
  issues.push({ path, message });
}

function slugMessage(value: string): string | null {
  const id = value.trim();
  if (id.length === 0) {
    return contentFieldErrors.id;
  }
  if (id.length > contentLimits.id || id.length < 3 || !slugPattern.test(id)) {
    return contentFieldErrors.slug;
  }
  return null;
}

function wholeNumber(value: string, max: number): number | null {
  const trimmed = value.trim();
  if (!wholeNumberPattern.test(trimmed)) {
    return null;
  }
  const parsed = Number(trimmed);
  if (parsed > max) {
    return null;
  }
  return parsed;
}

export function moduleDraftIssues(
  draft: ModuleDraftShape,
  context: { modules: readonly ModuleRef[]; editingId: string | null },
): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const id = draft.id.trim();
  const idMessage = slugMessage(draft.id);
  if (context.editingId && id !== context.editingId) {
    push(issues, "id", contentFieldErrors.idLocked);
  } else if (idMessage) {
    push(issues, "id", idMessage);
  } else if (context.modules.some((module) => module.id === id && module.id !== context.editingId)) {
    push(issues, "id", contentFieldErrors.idTaken);
  }

  const title = draft.title.trim();
  if (title.length === 0) {
    push(issues, "title", contentFieldErrors.title);
  } else if (title.length > contentLimits.title) {
    push(issues, "title", contentFieldErrors.titleLong);
  }

  const description = draft.description.trim();
  if (description.length === 0) {
    push(issues, "description", contentFieldErrors.description);
  } else if (description.length > contentLimits.description) {
    push(issues, "description", contentFieldErrors.descriptionLong);
  }

  if (!isModuleKind(draft.kind)) {
    push(issues, "kind", contentFieldErrors.kind);
  }
  if (!isModuleIcon(draft.icon)) {
    push(issues, "icon", contentFieldErrors.icon);
  }

  const label = draft.label.trim();
  if (label.length === 0) {
    push(issues, "label", contentFieldErrors.label);
  } else if (label.length > contentLimits.label) {
    push(issues, "label", contentFieldErrors.labelLong);
  }

  const order = wholeNumber(draft.order, contentLimits.orderMax);
  if (order === null) {
    push(issues, "order", contentFieldErrors.order);
  } else if (context.modules.some((module) => module.id !== context.editingId && module.order === order)) {
    push(issues, "order", contentFieldErrors.orderTaken);
  }

  return issues;
}

export function lessonDraftIssues(
  draft: LessonDraftShape,
  context: {
    modules: readonly ModuleRef[];
    lessons: readonly LessonRef[];
    editingId: string | null;
  },
): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const id = draft.id.trim();
  const idMessage = slugMessage(draft.id);
  if (context.editingId && id !== context.editingId) {
    push(issues, "id", contentFieldErrors.idLocked);
  } else if (idMessage) {
    push(issues, "id", idMessage);
  } else if (context.lessons.some((lesson) => lesson.id === id && lesson.id !== context.editingId)) {
    push(issues, "id", contentFieldErrors.idTaken);
  }

  const moduleId = draft.moduleId.trim();
  if (!context.modules.some((module) => module.id === moduleId)) {
    push(issues, "moduleId", contentFieldErrors.module);
  }

  const title = draft.title.trim();
  if (title.length === 0) {
    push(issues, "title", contentFieldErrors.title);
  } else if (title.length > contentLimits.title) {
    push(issues, "title", contentFieldErrors.titleLong);
  }

  const order = wholeNumber(draft.order, contentLimits.orderMax);
  if (order === null) {
    push(issues, "order", contentFieldErrors.order);
  } else if (
    context.lessons.some(
      (lesson) => lesson.id !== context.editingId && lesson.moduleId === moduleId && lesson.order === order,
    )
  ) {
    push(issues, "order", contentFieldErrors.orderTaken);
  }

  const minutes = wholeNumber(draft.estimatedMinutes, contentLimits.minutesMax);
  if (minutes === null) {
    push(issues, "estimatedMinutes", contentFieldErrors.minutes);
  }

  const content = draft.content.trim();
  if (content.length === 0) {
    push(issues, "content", contentFieldErrors.content);
  } else if (content.length > contentLimits.lesson) {
    push(issues, "content", contentFieldErrors.contentLong);
  }

  return issues;
}

export function assertModuleDraft(
  draft: ModuleDraft,
  context: { modules: readonly ModuleRef[]; editingId: string | null },
): void {
  const first = moduleDraftIssues(moduleToShape(draft), context)[0];
  if (first) {
    throw new Error(first.message);
  }
}

export function assertLessonDraft(
  draft: LessonDraft,
  context: { modules: readonly ModuleRef[]; lessons: readonly LessonRef[]; editingId: string | null },
): void {
  const first = lessonDraftIssues(lessonToShape(draft), context)[0];
  if (first) {
    throw new Error(first.message);
  }
}

function moduleToShape(draft: ModuleDraft): ModuleDraftShape {
  return {
    id: draft.id,
    title: draft.title,
    description: draft.description,
    kind: draft.kind,
    label: draft.label,
    icon: draft.icon,
    order: String(draft.order),
  };
}

function lessonToShape(draft: LessonDraft): LessonDraftShape {
  return {
    id: draft.id,
    moduleId: draft.moduleId,
    order: String(draft.order),
    title: draft.title,
    estimatedMinutes: String(draft.estimatedMinutes),
    content: draft.content,
  };
}

export function buildModule(draft: ModuleDraft, lessons: readonly Lesson[]): Module {
  return {
    id: draft.id.trim(),
    title: draft.title.trim(),
    description: draft.description.trim(),
    kind: draft.kind,
    label: draft.label.trim(),
    icon: draft.icon,
    order: draft.order,
    lessons,
  };
}

export function buildLesson(draft: LessonDraft): Lesson {
  return {
    id: draft.id.trim(),
    moduleId: draft.moduleId.trim(),
    order: draft.order,
    title: draft.title.trim(),
    estimatedMinutes: draft.estimatedMinutes,
    content: draft.content.trim(),
  };
}

export function sortModules(courseModules: readonly Module[]): Module[] {
  return [...courseModules].sort((left, right) => left.order - right.order || compareText(left.title, right.title));
}

export function sortLessons(lessons: readonly Lesson[]): Lesson[] {
  return [...lessons].sort((left, right) => left.order - right.order || compareText(left.title, right.title));
}

export function sortScenarios(scenarios: readonly Scenario[]): Scenario[] {
  return [...scenarios].sort((left, right) => compareText(left.title, right.title));
}

function compareText(left: string, right: string): number {
  if (left < right) {
    return -1;
  }
  if (left > right) {
    return 1;
  }
  return 0;
}

export function lessonsIn(courseModules: readonly Module[]): Lesson[] {
  return courseModules.flatMap((courseModule) => [...courseModule.lessons]);
}

export function nextPosition(used: readonly number[]): number {
  const highest = used.reduce((max, value) => Math.max(max, value), 0);
  return Math.min(contentLimits.orderMax, Math.max(1, highest + 1));
}

function moduleShape(value: unknown): ModuleDraftShape | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    typeof value.description !== "string" ||
    typeof value.kind !== "string" ||
    typeof value.label !== "string" ||
    typeof value.icon !== "string" ||
    typeof value.order !== "number"
  ) {
    return null;
  }
  return {
    id: value.id,
    title: value.title,
    description: value.description,
    kind: value.kind,
    label: value.label,
    icon: value.icon,
    order: String(value.order),
  };
}

function lessonShape(value: unknown): LessonDraftShape | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    typeof value.id !== "string" ||
    typeof value.moduleId !== "string" ||
    typeof value.order !== "number" ||
    typeof value.title !== "string" ||
    typeof value.estimatedMinutes !== "number" ||
    typeof value.content !== "string"
  ) {
    return null;
  }
  return {
    id: value.id,
    moduleId: value.moduleId,
    order: String(value.order),
    title: value.title,
    estimatedMinutes: String(value.estimatedMinutes),
    content: value.content,
  };
}

function draftModule(shape: ModuleDraftShape): ModuleDraft | null {
  if (!isModuleKind(shape.kind) || !isModuleIcon(shape.icon)) {
    return null;
  }
  const order = wholeNumber(shape.order, contentLimits.orderMax);
  if (order === null) {
    return null;
  }
  return {
    id: shape.id.trim(),
    title: shape.title.trim(),
    description: shape.description.trim(),
    kind: shape.kind,
    label: shape.label.trim(),
    icon: shape.icon,
    order,
  };
}

function draftLesson(shape: LessonDraftShape): LessonDraft | null {
  const order = wholeNumber(shape.order, contentLimits.orderMax);
  const estimatedMinutes = wholeNumber(shape.estimatedMinutes, contentLimits.minutesMax);
  if (order === null || estimatedMinutes === null) {
    return null;
  }
  return {
    id: shape.id.trim(),
    moduleId: shape.moduleId.trim(),
    order,
    title: shape.title.trim(),
    estimatedMinutes,
    content: shape.content.trim(),
  };
}

function readStoredLessons(value: unknown, moduleId: string, accepted: readonly LessonRef[]): Lesson[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const lessons: Lesson[] = [];
  const refs: LessonRef[] = [...accepted];
  for (const item of value) {
    const shape = lessonShape(item);
    if (!shape || shape.moduleId.trim() !== moduleId) {
      return null;
    }
    const issues = lessonDraftIssues(shape, {
      modules: [{ id: moduleId, order: 1 }],
      lessons: refs,
      editingId: null,
    });
    const draft = draftLesson(shape);
    if (issues.length > 0 || !draft) {
      return null;
    }
    const lesson = buildLesson(draft);
    lessons.push(lesson);
    refs.push({ id: lesson.id, moduleId: lesson.moduleId, order: lesson.order });
  }
  return lessons;
}

function readStoredModule(value: unknown, accepted: readonly Module[]): Module | null {
  const shape = moduleShape(value);
  if (!shape || !isRecord(value)) {
    return null;
  }
  const issues = moduleDraftIssues(shape, { modules: accepted, editingId: null });
  const draft = draftModule(shape);
  if (issues.length > 0 || !draft) {
    return null;
  }
  const priorLessons = lessonsIn(accepted).map((lesson) => ({
    id: lesson.id,
    moduleId: lesson.moduleId,
    order: lesson.order,
  }));
  const lessons = readStoredLessons(value.lessons, draft.id, priorLessons);
  if (!lessons) {
    return null;
  }
  return buildModule(draft, lessons);
}

/** Reads a stored admin content file. Invalid items are left out. */
export function parseContentFile(value: unknown): ContentSnapshot | null {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.modules) || !Array.isArray(value.scenarios)) {
    return null;
  }
  const file = value as ContentFile;
  const courseModules: Module[] = [];
  for (const item of file.modules) {
    const courseModule = readStoredModule(item, courseModules);
    if (courseModule) {
      courseModules.push(courseModule);
    }
  }
  const moduleIds = courseModules.map((courseModule) => courseModule.id);
  const scenarios: Scenario[] = [];
  const takenIds: string[] = [];
  for (const item of file.scenarios) {
    const parsed = parseScenarioValue(item, { moduleIds, takenIds });
    if (parsed.ok) {
      scenarios.push(parsed.scenario);
      takenIds.push(parsed.scenario.id);
    }
  }
  return { modules: courseModules, scenarios };
}

export function serializeContentFile(snapshot: ContentSnapshot): string {
  const file: ContentFile = {
    version: 1,
    modules: [...snapshot.modules],
    scenarios: [...snapshot.scenarios],
  };
  return JSON.stringify(file);
}

/** The typed course, copied so later edits do not change src/data. */
export function catalogueContent(): ContentSnapshot {
  return {
    modules: JSON.parse(JSON.stringify(catalogueModules)) as Module[],
    scenarios: JSON.parse(JSON.stringify(catalogueScenarios)) as Scenario[],
  };
}

export function contentRoundTripOk(snapshot: ContentSnapshot): boolean {
  const parsed = parseContentFile({
    version: 1,
    modules: snapshot.modules,
    scenarios: snapshot.scenarios,
  });
  return (
    parsed !== null &&
    parsed.modules.length === snapshot.modules.length &&
    parsed.scenarios.length === snapshot.scenarios.length &&
    parsed.modules.every((courseModule, index) => courseModule.lessons.length === snapshot.modules[index]?.lessons.length)
  );
}
