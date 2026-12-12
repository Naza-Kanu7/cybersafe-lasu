"use client";

import { useId } from "react";
import type { FieldPath, UseFormRegister } from "react-hook-form";
import { Notice } from "@/components/layout/notice";
import { susScalePoints } from "@/data/survey";
import type { SurveyFormValues } from "@/lib/survey-form";
import { cn } from "@/lib/utils";

const ratingNames = [
  "ratings.0",
  "ratings.1",
  "ratings.2",
  "ratings.3",
  "ratings.4",
  "ratings.5",
  "ratings.6",
  "ratings.7",
  "ratings.8",
  "ratings.9",
] as const satisfies readonly FieldPath<SurveyFormValues>[];

export function surveyRatingName(index: number): (typeof ratingNames)[number] | null {
  return ratingNames[index] ?? null;
}

type ScalePoint = (typeof susScalePoints)[number];

type SurveyScaleProps = {
  index: number;
  question: string;
  error?: string;
  register: UseFormRegister<SurveyFormValues>;
  legendId?: string;
};

export function SurveyScale({ index, question, error, register, legendId }: SurveyScaleProps) {
  const errorId = useId();
  const name = surveyRatingName(index);
  if (!name) {
    return null;
  }

  return (
    <fieldset
      className="m-0 min-w-0 border-0 p-0"
      aria-required="true"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
    >
      <legend
        id={legendId}
        tabIndex={legendId ? -1 : undefined}
        className="scroll-mt-40 font-heading text-2xl font-semibold leading-8 tracking-tight text-balance outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="sr-only">Statement {index + 1} of 10. </span>
        {question}
      </legend>
      <div className="relative mt-5">
        <div
          aria-hidden="true"
          className="absolute top-6 right-[10%] left-[10%] hidden h-px bg-border sm:block"
        />
        <div className="relative flex flex-col gap-2 sm:grid sm:grid-cols-5 sm:items-start sm:gap-1">
          {susScalePoints.map((point) => (
            <ScaleChoice key={point.value} point={point} name={name} register={register} />
          ))}
        </div>
      </div>
      {error ? (
        <Notice id={errorId} tone="danger" role="alert" className="mt-3">
          {error}
        </Notice>
      ) : null}
    </fieldset>
  );
}

function ScaleChoice({
  point,
  name,
  register,
}: {
  point: ScalePoint;
  name: (typeof ratingNames)[number];
  register: UseFormRegister<SurveyFormValues>;
}) {
  return (
    <label
      className={cn(
        "group relative z-10 flex min-h-14 min-w-0 cursor-pointer items-center gap-3 rounded-2xl border-2 border-border bg-card px-3 py-2.5 shadow-xs transition-colors",
        "hover:border-primary/40 hover:bg-lasu-blue-50 active:bg-lasu-blue-100",
        "has-[:checked]:border-primary has-[:checked]:bg-lasu-blue-50",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
        "sm:flex-col sm:gap-2 sm:border-0 sm:bg-transparent sm:px-1 sm:py-0 sm:shadow-none sm:hover:bg-transparent sm:active:bg-transparent",
        "sm:has-[:checked]:border-0 sm:has-[:checked]:bg-transparent",
      )}
    >
      <input {...register(name)} type="radio" value={String(point.value)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-border bg-card font-heading text-base font-semibold tabular-nums shadow-xs transition-colors",
          "group-hover:border-primary",
          "peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-checked:ring-2 peer-checked:ring-lasu-gold peer-checked:ring-offset-2",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
          "sm:size-12 sm:text-lg",
        )}
      >
        {point.value}
      </span>
      <span
        className={cn(
          "text-base leading-6 font-medium",
          "sm:text-center sm:text-caption sm:leading-tight sm:text-muted-foreground",
          "sm:peer-checked:font-semibold sm:peer-checked:text-foreground",
        )}
      >
        {point.label}
      </span>
    </label>
  );
}
