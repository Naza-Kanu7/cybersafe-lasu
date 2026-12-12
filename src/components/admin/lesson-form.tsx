"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { adminCopy } from "@/data/admin";
import { AdminEditorHeading, AdminSelect, AdminTextArea, AdminTextInput, adminFormClass } from "@/components/admin/admin-fields";
import { LessonBody } from "@/components/learning/lesson-body";
import { Notice } from "@/components/layout/notice";
import { Button } from "@/components/ui/button";
import { contentLimits, lessonsIn } from "@/lib/admin-content";
import {
  createLessonFormSchema,
  emptyLessonFormValues,
  lessonToFormValues,
  toLessonDraft,
  type LessonFormValues,
} from "@/lib/lesson-form";
import { adminService } from "@/services";
import type { Lesson } from "@/types/lesson";
import type { Module } from "@/types/module";

type LessonFormProps = {
  modules: readonly Module[];
  editing: Lesson | null;
  moduleId: string;
  nextOrder: number;
  onCancel: () => void;
  onSaved: () => void;
};

export function LessonForm({ modules, editing, moduleId, nextOrder, onCancel, onSaved }: LessonFormProps) {
  const formId = useId();
  const editingId = editing?.id ?? null;
  const lessons = useMemo(() => lessonsIn(modules), [modules]);
  const schema = useMemo(
    () => createLessonFormSchema({ modules, lessons, editingId }),
    [modules, lessons, editingId],
  );
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LessonFormValues>({
    resolver: zodResolver(schema),
    defaultValues: editing ? lessonToFormValues(editing) : emptyLessonFormValues(moduleId, nextOrder),
  });
  const [preview, setPreview] = useState(editing?.content ?? "");

  useEffect(() => {
    document.getElementById(formId)?.scrollIntoView({ block: "nearest" });
  }, [formId]);

  async function onSubmit(values: LessonFormValues) {
    try {
      const draft = toLessonDraft(values, { modules, lessons, editingId });
      if (editing) {
        await adminService.updateLesson(editing.id, draft);
      } else {
        await adminService.createLesson(draft);
      }
      onSaved();
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "The lesson could not be saved. Try again.",
      });
    }
  }

  const previewText = preview.trim();

  return (
    <form
      id={formId}
      className={adminFormClass}
      noValidate
      aria-busy={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    >
      <AdminEditorHeading>{editing ? adminCopy.editLesson : adminCopy.addLesson}</AdminEditorHeading>
      <div className="grid gap-5 sm:grid-cols-2">
        <AdminTextInput
          label={adminCopy.idLabel}
          hint={editing ? adminCopy.idLockedHint : adminCopy.idHint}
          maxLength={contentLimits.id}
          error={errors.id?.message}
          registration={register("id")}
          readOnly={editing !== null}
        />
        <AdminTextInput
          label={adminCopy.titleLabel}
          hint={adminCopy.lessonTitleHint}
          maxLength={contentLimits.title}
          error={errors.title?.message}
          registration={register("title")}
        />
        <AdminSelect label={adminCopy.moduleLabel} error={errors.moduleId?.message} registration={register("moduleId")}>
          {modules.map((courseModule) => (
            <option key={courseModule.id} value={courseModule.id}>
              {courseModule.title}
            </option>
          ))}
        </AdminSelect>
        <AdminTextInput
          label={adminCopy.positionLabel}
          hint={adminCopy.lessonOrderHint}
          maxLength={2}
          error={errors.order?.message}
          registration={register("order")}
          inputMode="numeric"
        />
        <AdminTextInput
          label={adminCopy.minutesLabel}
          hint={adminCopy.minutesHint}
          maxLength={2}
          error={errors.estimatedMinutes?.message}
          registration={register("estimatedMinutes")}
          inputMode="numeric"
        />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <AdminTextArea
          label={adminCopy.lessonBodyLabel}
          hint={adminCopy.lessonBodyHint}
          maxLength={contentLimits.lesson}
          rows={16}
          error={errors.content?.message}
          registration={register("content")}
          onValueChange={setPreview}
        />
        <section aria-label={adminCopy.lessonPreview} className="min-w-0">
          <p className="text-sm font-medium">{adminCopy.lessonPreview}</p>
          <div className="mt-2 min-h-40 rounded-2xl border border-border bg-neutral-50 p-4 shadow-xs">
            {previewText ? (
              <LessonBody content={previewText} headingLevel="h3" />
            ) : (
              <p className="rounded-xl border border-dashed border-border-strong px-4 py-6 text-sm leading-6 text-muted-foreground">
                {adminCopy.lessonPreviewEmpty}
              </p>
            )}
          </div>
        </section>
      </div>
      {errors.root?.message ? (
        <Notice tone="danger" role="alert">
          {errors.root.message}
        </Notice>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" className="h-11 px-4" disabled={isSubmitting}>
          {isSubmitting ? adminCopy.savingLesson : adminCopy.saveLesson}
        </Button>
        <Button type="button" variant="outline" className="h-11 bg-card px-4" disabled={isSubmitting} onClick={onCancel}>
          {adminCopy.cancel}
        </Button>
      </div>
    </form>
  );
}
