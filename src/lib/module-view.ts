import type { Module, ModuleIcon, ModuleKind } from "@/types/module";

export type ModuleCardData = {
  id: string;
  title: string;
  description: string;
  kind: ModuleKind;
  label: string;
  icon: ModuleIcon;
  lessonCount: number;
  /** Sum of the lesson reading times. Quiz and scenario time is not included. */
  estimatedMinutes: number;
};

export type LessonLinkData = {
  id: string;
  order: number;
  title: string;
  estimatedMinutes: number;
};

export type ModuleOverviewData = ModuleCardData & {
  lessons: readonly LessonLinkData[];
};

export type LessonNavTarget = {
  id: string;
  title: string;
};

export type LessonReaderData = {
  moduleId: string;
  moduleTitle: string;
  lessonId: string;
  title: string;
  order: number;
  /** 1-based place in the module lesson list. */
  position: number;
  lessonCount: number;
  estimatedMinutes: number;
  content: string;
  previous: LessonNavTarget | null;
  next: LessonNavTarget | null;
};

function byOrder<T extends { order: number }>(items: readonly T[]): T[] {
  return [...items].sort((left, right) => left.order - right.order);
}

export function toModuleCard(module: Module): ModuleCardData {
  return {
    id: module.id,
    title: module.title,
    description: module.description,
    kind: module.kind,
    label: module.label,
    icon: module.icon,
    lessonCount: module.lessons.length,
    estimatedMinutes: module.lessons.reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0),
  };
}

export function toModuleOverview(module: Module): ModuleOverviewData {
  return {
    ...toModuleCard(module),
    lessons: byOrder(module.lessons).map((lesson) => ({
      id: lesson.id,
      order: lesson.order,
      title: lesson.title,
      estimatedMinutes: lesson.estimatedMinutes,
    })),
  };
}

export function toLessonReader(module: Module, lessonId: string): LessonReaderData | null {
  const lessons = byOrder(module.lessons);
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  const lesson = lessons[index];
  if (!lesson) {
    return null;
  }

  const previous = lessons[index - 1];
  const next = lessons[index + 1];

  return {
    moduleId: module.id,
    moduleTitle: module.title,
    lessonId: lesson.id,
    title: lesson.title,
    order: lesson.order,
    position: index + 1,
    lessonCount: lessons.length,
    estimatedMinutes: lesson.estimatedMinutes,
    content: lesson.content,
    previous: previous ? { id: previous.id, title: previous.title } : null,
    next: next ? { id: next.id, title: next.title } : null,
  };
}
