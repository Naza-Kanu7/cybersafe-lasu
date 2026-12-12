"use client";

import { useEffect, useId, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { adminCopy, moduleIconLabels, moduleKindLabels } from "@/data/admin";
import { AdminEditorHeading, AdminSelect, AdminTextArea, AdminTextInput, adminFormClass } from "@/components/admin/admin-fields";
import { Notice } from "@/components/layout/notice";
import { Button } from "@/components/ui/button";
import { contentLimits } from "@/lib/admin-content";
import {
  createModuleFormSchema,
  emptyModuleFormValues,
  moduleToFormValues,
  toModuleDraft,
  type ModuleFormValues,
} from "@/lib/module-form";
import { adminService } from "@/services";
import type { Module, ModuleIcon, ModuleKind } from "@/types/module";

const kinds: readonly ModuleKind[] = ["core", "mini"];
const icons: readonly ModuleIcon[] = ["mail", "key", "shield", "lock", "bot"];

type ModuleFormProps = {
  modules: readonly Module[];
  editing: Module | null;
  nextOrder: number;
  onCancel: () => void;
  onSaved: () => void;
};

export function ModuleForm({ modules, editing, nextOrder, onCancel, onSaved }: ModuleFormProps) {
  const formId = useId();
  const editingId = editing?.id ?? null;
  const schema = useMemo(() => createModuleFormSchema({ modules, editingId }), [modules, editingId]);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ModuleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: editing ? moduleToFormValues(editing) : emptyModuleFormValues(nextOrder),
  });

  useEffect(() => {
    document.getElementById(formId)?.scrollIntoView({ block: "nearest" });
  }, [formId]);

  async function onSubmit(values: ModuleFormValues) {
    try {
      const draft = toModuleDraft(values, { modules, editingId });
      if (editing) {
        await adminService.updateModule(editing.id, draft);
      } else {
        await adminService.createModule(draft);
      }
      onSaved();
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "The module could not be saved. Try again.",
      });
    }
  }

  return (
    <form
      id={formId}
      className={adminFormClass}
      noValidate
      aria-busy={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    >
      <AdminEditorHeading>{editing ? adminCopy.editModule : adminCopy.addModule}</AdminEditorHeading>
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
          hint={adminCopy.moduleTitleHint}
          maxLength={contentLimits.title}
          error={errors.title?.message}
          registration={register("title")}
        />
        <AdminSelect label={adminCopy.kindLabel} error={errors.kind?.message} registration={register("kind")}>
          {kinds.map((kind) => (
            <option key={kind} value={kind}>
              {moduleKindLabels[kind]}
            </option>
          ))}
        </AdminSelect>
        <AdminSelect label={adminCopy.iconLabel} error={errors.icon?.message} registration={register("icon")}>
          {icons.map((icon) => (
            <option key={icon} value={icon}>
              {moduleIconLabels[icon]}
            </option>
          ))}
        </AdminSelect>
        <AdminTextInput
          label={adminCopy.labelLabel}
          hint={adminCopy.labelHint}
          maxLength={contentLimits.label}
          error={errors.label?.message}
          registration={register("label")}
        />
        <AdminTextInput
          label={adminCopy.positionLabel}
          hint={adminCopy.orderHint}
          maxLength={2}
          error={errors.order?.message}
          registration={register("order")}
          inputMode="numeric"
        />
      </div>
      <AdminTextArea
        label={adminCopy.descriptionLabel}
        hint={adminCopy.descriptionHint}
        maxLength={contentLimits.description}
        rows={3}
        error={errors.description?.message}
        registration={register("description")}
      />
      {errors.root?.message ? (
        <Notice tone="danger" role="alert">
          {errors.root.message}
        </Notice>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" className="h-11 px-4" disabled={isSubmitting}>
          {isSubmitting ? adminCopy.savingModule : adminCopy.saveModule}
        </Button>
        <Button type="button" variant="outline" className="h-11 bg-card px-4" disabled={isSubmitting} onClick={onCancel}>
          {adminCopy.cancel}
        </Button>
      </div>
    </form>
  );
}
