"use client";

import { useId } from "react";
import type { FieldPath, UseFormRegister } from "react-hook-form";
import { susScalePoints, surveyCopy } from "@/data/survey";
import type { SurveyFormValues } from "@/lib/survey-form";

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

const choiceClass =
  "size-5 accent-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

type SurveyScaleProps = {
  index: number;
  question: string;
  error?: string;
  register: UseFormRegister<SurveyFormValues>;
};

export function SurveyScale({ index, question, error, register }: SurveyScaleProps) {
  const errorId = useId();
  const name = ratingNames[index];
  if (!name) {
    return null;
  }

  return (
    <fieldset
      className="border-t border-border py-5"
      aria-required="true"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
    >
      <legend className="text-base font-medium leading-6">
        <span className="mr-2 tabular-nums text-muted-foreground">{index + 1}.</span>
        {question}
      </legend>
      <div className="mt-3 flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>{surveyCopy.lowLabel}</span>
        <span className="text-right">{surveyCopy.highLabel}</span>
      </div>
      <div className="mt-2 grid grid-cols-5 gap-1">
        {susScalePoints.map((point) => (
          <label
            key={point.value}
            className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-md has-[:checked]:bg-secondary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
          >
            <input
              {...register(name)}
              type="radio"
              value={String(point.value)}
              className={choiceClass}
            />
            <span className="text-sm tabular-nums" aria-hidden="true">
              {point.value}
            </span>
            <span className="sr-only">{point.label}</span>
          </label>
        ))}
      </div>
      {error ? (
        <p id={errorId} className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
