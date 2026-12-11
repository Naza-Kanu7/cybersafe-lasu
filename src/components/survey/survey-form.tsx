"use client";

import { useId, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { SurveyScale } from "@/components/survey/survey-scale";
import { Button } from "@/components/ui/button";
import { surveyCommentMaxLength, surveyCopy, surveyOpenQuestions, susItemTexts } from "@/data/survey";
import {
  emptySurveyFormValues,
  surveyFormSchema,
  toSurveyInput,
  type SurveyFormValues,
} from "@/lib/survey-form";
import { surveyService } from "@/services";
import type { SurveyCommentKey, SusResponse } from "@/types/survey";

const fieldClass =
  "mt-2 min-h-28 w-full rounded-md border border-input bg-card px-3 py-2 text-base leading-6 text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive";

type SurveyFormProps = {
  onSaved: (response: SusResponse) => void;
};

export function SurveyForm({ onSaved }: SurveyFormProps) {
  const [saveError, setSaveError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SurveyFormValues>({
    resolver: zodResolver(surveyFormSchema),
    defaultValues: emptySurveyFormValues,
  });

  async function onSubmit(values: SurveyFormValues) {
    setSaveError(null);
    try {
      const saved = await surveyService.recordResponse(toSurveyInput(values));
      onSaved(saved);
    } catch {
      setSaveError(surveyCopy.saveError);
    }
  }

  return (
    <form
      className="flex flex-col gap-8"
      noValidate
      aria-busy={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    >
      <section aria-labelledby="sus-heading">
        <h2 id="sus-heading" className="text-xl font-semibold tracking-tight">
          {surveyCopy.scaleTitle}
        </h2>
        <p className="mt-2 text-base leading-7 text-muted-foreground">{surveyCopy.scaleIntro}</p>
        <div className="mt-2">
          {susItemTexts.map((question, index) => (
            <SurveyScale
              key={question}
              index={index}
              question={question}
              error={errors.ratings?.[index]?.message}
              register={register}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="comments-heading" className="flex flex-col gap-5">
        <div>
          <h2 id="comments-heading" className="text-xl font-semibold tracking-tight">
            {surveyCopy.commentsTitle}
          </h2>
          <p className="mt-2 text-base leading-7 text-muted-foreground">{surveyCopy.commentsIntro}</p>
        </div>
        {surveyOpenQuestions.map((question) => (
          <CommentField
            key={question.name}
            name={question.name}
            label={question.label}
            error={errors[question.name]?.message}
            register={register}
          />
        ))}
      </section>

      {saveError ? (
        <p role="alert" className="text-sm text-destructive">
          {saveError}
        </p>
      ) : null}

      <Button type="submit" disabled={isSubmitting} className="h-11 w-full px-5 text-base sm:w-auto">
        {isSubmitting ? surveyCopy.saving : surveyCopy.submit}
      </Button>
    </form>
  );
}

function CommentField({
  name,
  label,
  error,
  register,
}: {
  name: SurveyCommentKey;
  label: string;
  error?: string;
  register: ReturnType<typeof useForm<SurveyFormValues>>["register"];
}) {
  const fieldId = useId();
  const errorId = useId();

  return (
    <div>
      <label htmlFor={fieldId} className="text-base font-medium">
        {label}
      </label>
      <textarea
        {...register(name)}
        id={fieldId}
        rows={4}
        maxLength={surveyCommentMaxLength}
        autoComplete="off"
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={fieldClass}
      />
      {error ? (
        <p id={errorId} className="mt-1 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
