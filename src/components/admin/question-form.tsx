"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { adminCopy, difficultyLabels, questionTypeLabels } from "@/data/admin";
import { controlClass } from "@/components/auth/auth-fields";
import { Button } from "@/components/ui/button";
import { questionLimits } from "@/lib/admin-questions";
import {
  createQuestionFormSchema,
  emptyQuestionFormValues,
  questionToFormValues,
  toQuestionDraft,
  type QuestionFormValues,
} from "@/lib/question-form";
import { adminService } from "@/services";
import type { Question, QuestionDifficulty, QuestionType } from "@/types/question";

export type QuestionModuleOption = {
  id: string;
  title: string;
};

type QuestionFormProps = {
  modules: readonly QuestionModuleOption[];
  questions: readonly Question[];
  editing: Question | null;
  onCancel: () => void;
  onSaved: () => void;
};

const types: readonly QuestionType[] = ["practice", "pre", "post"];
const difficulties: readonly QuestionDifficulty[] = ["easy", "medium", "hard"];
const optionFields = [
  { name: "optionA", value: "a", label: "Option A" },
  { name: "optionB", value: "b", label: "Option B" },
  { name: "optionC", value: "c", label: "Option C" },
  { name: "optionD", value: "d", label: "Option D" },
] as const satisfies readonly {
  name: "optionA" | "optionB" | "optionC" | "optionD";
  value: "a" | "b" | "c" | "d";
  label: string;
}[];

const areaClass =
  "mt-2 min-h-28 w-full rounded-md border border-input bg-card px-3 py-2 text-base leading-6 text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive";

export function QuestionForm({ modules, questions, editing, onCancel, onSaved }: QuestionFormProps) {
  const formId = useId();
  const moduleIds = useMemo(() => modules.map((module) => module.id), [modules]);
  const editingId = editing?.id ?? null;
  const schema = useMemo(
    () => createQuestionFormSchema({ moduleIds, questions, editingId }),
    [moduleIds, questions, editingId],
  );
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<QuestionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: editing ? questionToFormValues(editing) : emptyQuestionFormValues(modules[0]?.id ?? ""),
  });
  const [questionType, setQuestionType] = useState(editing?.type ?? "practice");

  useEffect(() => {
    document.getElementById(formId)?.scrollIntoView({ block: "nearest" });
  }, [formId]);

  async function onSubmit(values: QuestionFormValues) {
    try {
      const draft = toQuestionDraft(values, { moduleIds, questions, editingId });
      if (editing) {
        await adminService.updateQuestion(editing.id, draft);
      } else {
        await adminService.createQuestion(draft);
      }
      onSaved();
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "The question could not be saved. Try again.",
      });
    }
  }

  return (
    <form
      id={formId}
      className="flex flex-col gap-5 rounded-xl border border-border bg-card p-4 sm:p-6"
      noValidate
      aria-busy={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    >
      <h2 className="text-xl font-semibold tracking-tight">
        {editing ? adminCopy.editQuestion : adminCopy.addQuestion}
      </h2>
      <div className="grid gap-5 sm:grid-cols-3">
        <SelectField
          label={adminCopy.typeLabel}
          error={errors.type?.message}
          registration={register("type")}
          onValueChange={(value) => {
            if (value === "practice" || value === "pre" || value === "post") {
              setQuestionType(value);
            }
          }}
        >
          {types.map((type) => (
            <option key={type} value={type}>
              {questionTypeLabels[type]}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={adminCopy.moduleLabel}
          error={errors.moduleId?.message}
          registration={register("moduleId")}
        >
          {modules.map((module) => (
            <option key={module.id} value={module.id}>
              {module.title}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={adminCopy.difficultyLabel}
          error={errors.difficulty?.message}
          registration={register("difficulty")}
        >
          {difficulties.map((difficulty) => (
            <option key={difficulty} value={difficulty}>
              {difficultyLabels[difficulty]}
            </option>
          ))}
        </SelectField>
      </div>
      {questionType === "pre" || questionType === "post" ? (
        <TextInput
          label={adminCopy.stemLabel}
          hint={adminCopy.stemHint}
          maxLength={questionLimits.stem}
          error={errors.stemId?.message}
          registration={register("stemId")}
        />
      ) : null}
      <TextArea
        label={adminCopy.promptLabel}
        hint={adminCopy.promptHint}
        maxLength={questionLimits.prompt}
        error={errors.prompt?.message}
        registration={register("prompt")}
      />
      <fieldset>
        <legend className="text-base font-medium">{adminCopy.optionsLegend}</legend>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{adminCopy.optionsHint}</p>
        <div className="mt-3 flex flex-col gap-4">
          {optionFields.map((field) => (
            <OptionRow
              key={field.value}
              label={field.label}
              radioValue={field.value}
              error={errors[field.name]?.message}
              textRegistration={register(field.name)}
              radioRegistration={register("correctOptionId")}
            />
          ))}
        </div>
        {errors.correctOptionId?.message ? (
          <p className="mt-2 text-sm text-destructive">{errors.correctOptionId.message}</p>
        ) : null}
      </fieldset>
      <TextArea
        label={adminCopy.explanationLabel}
        hint={adminCopy.explanationHint}
        maxLength={questionLimits.explanation}
        error={errors.explanation?.message}
        registration={register("explanation")}
      />
      {errors.root?.message ? (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={isSubmitting} className="h-11 px-4">
          {isSubmitting ? adminCopy.savingQuestion : adminCopy.saveQuestion}
        </Button>
        <Button type="button" variant="outline" className="h-11 bg-card px-4" onClick={onCancel}>
          {adminCopy.cancel}
        </Button>
      </div>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className="mt-1 text-sm text-destructive">
      {message}
    </p>
  );
}

function SelectField({
  label,
  error,
  registration,
  onValueChange,
  children,
}: {
  label: string;
  error?: string;
  registration: UseFormRegisterReturn;
  onValueChange?: (value: string) => void;
  children: ReactNode;
}) {
  const id = useId();
  const errorId = useId();

  return (
    <div>
      <label htmlFor={id} className="text-base font-medium">
        {label}
      </label>
      <select
        {...registration}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`mt-2 ${controlClass}`}
        onChange={(event) => {
          void registration.onChange(event);
          onValueChange?.(event.target.value);
        }}
      >
        {children}
      </select>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function TextInput({
  label,
  hint,
  maxLength,
  error,
  registration,
}: {
  label: string;
  hint: string;
  maxLength: number;
  error?: string;
  registration: UseFormRegisterReturn;
}) {
  const id = useId();
  const hintId = useId();
  const errorId = useId();

  return (
    <div>
      <label htmlFor={id} className="text-base font-medium">
        {label}
      </label>
      <p id={hintId} className="mt-1 text-sm leading-6 text-muted-foreground">
        {hint}
      </p>
      <input
        {...registration}
        id={id}
        type="text"
        maxLength={maxLength}
        autoComplete="off"
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={`${hintId} ${error ? errorId : ""}`.trim()}
        className={`mt-2 ${controlClass}`}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function TextArea({
  label,
  hint,
  maxLength,
  error,
  registration,
}: {
  label: string;
  hint: string;
  maxLength: number;
  error?: string;
  registration: UseFormRegisterReturn;
}) {
  const id = useId();
  const hintId = useId();
  const errorId = useId();

  return (
    <div>
      <label htmlFor={id} className="text-base font-medium">
        {label}
      </label>
      <p id={hintId} className="mt-1 text-sm leading-6 text-muted-foreground">
        {hint}
      </p>
      <textarea
        {...registration}
        id={id}
        rows={4}
        maxLength={maxLength}
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={`${hintId} ${error ? errorId : ""}`.trim()}
        className={areaClass}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function OptionRow({
  label,
  radioValue,
  error,
  textRegistration,
  radioRegistration,
}: {
  label: string;
  radioValue: "a" | "b" | "c" | "d";
  error?: string;
  textRegistration: UseFormRegisterReturn;
  radioRegistration: UseFormRegisterReturn;
}) {
  const id = useId();
  const errorId = useId();

  return (
    <div>
      <div className="flex items-center gap-3">
        <input
          {...radioRegistration}
          type="radio"
          value={radioValue}
          aria-label={`Mark ${label} as correct`}
          className="size-5 shrink-0 accent-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        />
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
      </div>
      <input
        {...textRegistration}
        id={id}
        type="text"
        maxLength={questionLimits.option}
        autoComplete="off"
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`mt-2 ${controlClass}`}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}
