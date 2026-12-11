import { z } from "zod";
import {
  isModuleIcon,
  isModuleKind,
  moduleDraftIssues,
  type ModuleDraft,
  type ModuleDraftShape,
} from "@/lib/admin-content";
import type { Module } from "@/types/module";

export type ModuleFormValues = ModuleDraftShape;

type ModuleFormContext = {
  modules: readonly Module[];
  editingId: string | null;
};

export function emptyModuleFormValues(order: number): ModuleFormValues {
  return {
    id: "",
    title: "",
    description: "",
    kind: "core",
    label: "",
    icon: "shield",
    order: String(order),
  };
}

export function moduleToFormValues(courseModule: Module): ModuleFormValues {
  return {
    id: courseModule.id,
    title: courseModule.title,
    description: courseModule.description,
    kind: courseModule.kind,
    label: courseModule.label,
    icon: courseModule.icon,
    order: String(courseModule.order),
  };
}

export function createModuleFormSchema(context: ModuleFormContext) {
  return z
    .object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      kind: z.string(),
      label: z.string(),
      icon: z.string(),
      order: z.string(),
    })
    .superRefine((value, ctx) => {
      for (const issue of moduleDraftIssues(value, context)) {
        ctx.addIssue({ code: "custom", message: issue.message, path: [issue.path] });
      }
    });
}

export function toModuleDraft(values: ModuleFormValues, context: ModuleFormContext): ModuleDraft {
  const first = moduleDraftIssues(values, context)[0];
  if (first) {
    throw new Error(first.message);
  }
  if (!isModuleKind(values.kind) || !isModuleIcon(values.icon)) {
    throw new Error("Choose a kind and an icon.");
  }
  return {
    id: values.id.trim(),
    title: values.title.trim(),
    description: values.description.trim(),
    kind: values.kind,
    label: values.label.trim(),
    icon: values.icon,
    order: Number(values.order),
  };
}
