import { z } from "zod";
import { lessonDraftIssues, type LessonDraft, type LessonDraftShape } from "@/lib/admin-content";
import type { Lesson } from "@/types/lesson";
import type { Module } from "@/types/module";

export type LessonFormValues = LessonDraftShape;

type LessonFormContext = {
  modules: readonly Module[];
  lessons: readonly Lesson[];
  editingId: string | null;
};

export function emptyLessonFormValues(moduleId: string, order: number): LessonFormValues {
  return {
    id: "",
    moduleId,
    order: String(order),
    title: "",
    estimatedMinutes: "5",
    content: "",
  };
}

export function lessonToFormValues(lesson: Lesson): LessonFormValues {
  return {
    id: lesson.id,
    moduleId: lesson.moduleId,
    order: String(lesson.order),
    title: lesson.title,
    estimatedMinutes: String(lesson.estimatedMinutes),
    content: lesson.content,
  };
}

export function createLessonFormSchema(context: LessonFormContext) {
  return z
    .object({
      id: z.string(),
      moduleId: z.string(),
      order: z.string(),
      title: z.string(),
      estimatedMinutes: z.string(),
      content: z.string(),
    })
    .superRefine((value, ctx) => {
      for (const issue of lessonDraftIssues(value, context)) {
        ctx.addIssue({ code: "custom", message: issue.message, path: [issue.path] });
      }
    });
}

export function toLessonDraft(values: LessonFormValues, context: LessonFormContext): LessonDraft {
  const first = lessonDraftIssues(values, context)[0];
  if (first) {
    throw new Error(first.message);
  }
  return {
    id: values.id.trim(),
    moduleId: values.moduleId.trim(),
    order: Number(values.order),
    title: values.title.trim(),
    estimatedMinutes: Number(values.estimatedMinutes),
    content: values.content.trim(),
  };
}
