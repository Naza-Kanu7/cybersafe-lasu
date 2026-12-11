"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormRegister } from "react-hook-form";
import { consentNotice } from "@/data/consent";
import {
  facultyOptions,
  mainDeviceOptions,
  priorTrainingOptions,
  profileFormCopy,
  studyLevelOptions,
} from "@/data/participant-profile";
import { Button } from "@/components/ui/button";
import { consentFormSchema, toParticipationInput, type ConsentFormValues } from "@/lib/consent-form";
import { preAssessmentPath } from "@/lib/learning-paths";
import { assessmentService } from "@/services";

const controlClass =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-base text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive";

const choiceClass =
  "size-5 shrink-0 accent-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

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

function ChoiceGroup({
  name,
  legend,
  hint,
  options,
  error,
  register,
}: {
  name: "priorTraining" | "mainDevice";
  legend: string;
  hint?: string;
  options: readonly { value: string; label: string }[];
  error?: string;
  register: UseFormRegister<ConsentFormValues>;
}) {
  const hintId = useId();
  const errorId = useId();
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");

  return (
    <fieldset aria-invalid={error ? true : undefined} aria-describedby={describedBy || undefined}>
      <legend className="text-base font-medium">{legend}</legend>
      {hint ? (
        <p id={hintId} className="mt-1 text-sm leading-6 text-muted-foreground">
          {hint}
        </p>
      ) : null}
      <div className="mt-2 flex flex-col">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-1"
          >
            <input
              {...register(name)}
              type="radio"
              value={option.value}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy || undefined}
              className={choiceClass}
            />
            <span className="text-base">{option.label}</span>
          </label>
        ))}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}

export function ConsentForm() {
  const router = useRouter();
  const agreeId = useId();
  const agreeErrorId = useId();
  const levelId = useId();
  const levelErrorId = useId();
  const facultyId = useId();
  const facultyErrorId = useId();
  const [saveError, setSaveError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ConsentFormValues>({
    resolver: zodResolver(consentFormSchema),
    defaultValues: {
      agreed: false,
      level: "",
      faculty: "",
      priorTraining: "",
      mainDevice: "",
    },
  });

  async function onSubmit(values: ConsentFormValues) {
    setSaveError(null);
    try {
      await assessmentService.recordParticipation(toParticipationInput(values));
    } catch {
      setSaveError(profileFormCopy.saveError);
      return;
    }

    router.push(preAssessmentPath);
  }

  const agreeError = errors.agreed?.message;
  const levelError = errors.level?.message;
  const facultyError = errors.faculty?.message;

  return (
    <form
      className="flex flex-col gap-6 rounded-xl border border-border bg-card p-4 sm:p-6"
      noValidate
      aria-busy={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    >
      <div>
        <label htmlFor={agreeId} className="flex min-h-11 cursor-pointer items-start gap-3">
          <input
            {...register("agreed")}
            id={agreeId}
            type="checkbox"
            aria-required="true"
            aria-invalid={agreeError ? true : undefined}
            aria-describedby={agreeError ? agreeErrorId : undefined}
            className={`mt-1 ${choiceClass}`}
          />
          <span className="text-base leading-6">{consentNotice.agreeLabel}</span>
        </label>
        <FieldError id={agreeErrorId} message={agreeError} />
      </div>

      <section className="flex flex-col gap-5 border-t border-border pt-5" aria-labelledby="about-you">
        <h2 id="about-you" className="text-xl font-semibold tracking-tight">
          {profileFormCopy.sectionTitle}
        </h2>
        <p className="text-base leading-7 text-muted-foreground">{profileFormCopy.sectionIntro}</p>

        <div>
          <label htmlFor={levelId} className="text-base font-medium">
            {profileFormCopy.levelLabel}
          </label>
          <select
            {...register("level")}
            id={levelId}
            aria-required="true"
            aria-invalid={levelError ? true : undefined}
            aria-describedby={levelError ? levelErrorId : undefined}
            className={`mt-2 ${controlClass}`}
          >
            <option value="">{profileFormCopy.levelPlaceholder}</option>
            {studyLevelOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError id={levelErrorId} message={levelError} />
        </div>

        <div>
          <label htmlFor={facultyId} className="text-base font-medium">
            {profileFormCopy.facultyLabel}
          </label>
          <select
            {...register("faculty")}
            id={facultyId}
            aria-required="true"
            aria-invalid={facultyError ? true : undefined}
            aria-describedby={facultyError ? facultyErrorId : undefined}
            className={`mt-2 ${controlClass}`}
          >
            <option value="">{profileFormCopy.facultyPlaceholder}</option>
            {facultyOptions.map((option) => (
              <option key={option.value} value={option.label}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError id={facultyErrorId} message={facultyError} />
        </div>

        <ChoiceGroup
          name="priorTraining"
          legend={profileFormCopy.priorTrainingLabel}
          options={priorTrainingOptions}
          error={errors.priorTraining?.message}
          register={register}
        />

        <ChoiceGroup
          name="mainDevice"
          legend={profileFormCopy.deviceLabel}
          hint={profileFormCopy.deviceHint}
          options={mainDeviceOptions}
          error={errors.mainDevice?.message}
          register={register}
        />
      </section>

      {saveError ? (
        <p role="alert" className="text-sm text-destructive">
          {saveError}
        </p>
      ) : null}

      <Button type="submit" disabled={isSubmitting} className="h-11 w-full px-5 text-base sm:w-auto">
        {isSubmitting ? profileFormCopy.saving : profileFormCopy.submit}
      </Button>
    </form>
  );
}
