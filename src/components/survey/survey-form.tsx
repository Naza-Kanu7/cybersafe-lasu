"use client";

import { useEffect, useId, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { SurveyScale, surveyRatingName } from "@/components/survey/survey-scale";
import { ProgressBar } from "@/components/learning/progress-bar";
import { Button } from "@/components/ui/button";
import { surveyCommentMaxLength, surveyCopy, surveyOpenQuestions, susItemTexts } from "@/data/survey";
import { useSiteChromeHeight } from "@/hooks/use-site-chrome-height";
import {
  emptySurveyFormValues,
  surveyFormSchema,
  toSurveyInput,
  type SurveyFormValues,
} from "@/lib/survey-form";
import { surveyService } from "@/services";
import type { SurveyCommentKey, SusResponse } from "@/types/survey";

const fieldClass =
  "mt-2 min-h-32 w-full resize-y rounded-xl border border-border-strong bg-card px-3 py-3 text-base leading-6 text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive";

const stepMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.2, ease: "easeOut" as const },
};

const commentStep = susItemTexts.length;
const totalSteps = susItemTexts.length + 1;

type SurveyFormProps = {
  onSaved: (response: SusResponse) => void;
};

export function SurveyForm({ onSaved }: SurveyFormProps) {
  const chromeHeight = useSiteChromeHeight();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const moved = useRef(false);
  const {
    register,
    handleSubmit,
    trigger,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SurveyFormValues>({
    resolver: zodResolver(surveyFormSchema),
    defaultValues: emptySurveyFormValues,
    shouldUnregister: false,
  });
  const ratings = useWatch({ control, name: "ratings" });
  const onComments = step === commentStep;
  const selectedRating = onComments ? "" : (ratings?.[step] ?? "");
  const canContinue = selectedRating.length > 0;

  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }

    const timer = window.setTimeout(() => {
      document.getElementById("survey-step-heading")?.focus();
    }, 240);

    return () => {
      window.clearTimeout(timer);
    };
  }, [step]);

  async function onSubmit(values: SurveyFormValues) {
    setSaveError(null);
    try {
      const saved = await surveyService.recordResponse(toSurveyInput(values));
      onSaved(saved);
    } catch {
      setSaveError(surveyCopy.saveError);
    }
  }

  function onInvalid(formErrors: FieldErrors<SurveyFormValues>) {
    const ratingErrors = formErrors.ratings;
    if (ratingErrors) {
      for (let index = 0; index < susItemTexts.length; index += 1) {
        if (ratingErrors[index]) {
          setStep(index);
          return;
        }
      }
    }

    setStep(commentStep);
  }

  async function goNext() {
    const name = surveyRatingName(step);
    if (!name) {
      return;
    }

    const valid = await trigger(name);
    if (!valid) {
      return;
    }

    setStep((current) => Math.min(commentStep, current + 1));
  }

  const progressText = onComments
    ? "Comments"
    : `Statement ${step + 1} of ${susItemTexts.length}`;

  return (
    <MotionConfig reducedMotion="user">
      <form
        className="flex flex-col gap-6"
        noValidate
        aria-busy={isSubmitting}
        onSubmit={handleSubmit(onSubmit, onInvalid)}
      >
        <div
          className="sticky z-30 border-b border-border bg-background py-3"
          style={{ top: chromeHeight }}
        >
          <ProgressBar
            prominent
            label="Survey progress"
            value={((step + 1) / totalSteps) * 100}
            valueText={progressText}
          />
        </div>

        {onComments ? null : (
          <div>
            <h2 className="font-heading text-xl font-semibold tracking-tight">{surveyCopy.scaleTitle}</h2>
            <p className="mt-2 text-base leading-7 text-muted-foreground">{surveyCopy.scaleIntro}</p>
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} {...stepMotion}>
            {onComments ? (
              <CommentSection errors={errors} register={register} />
            ) : (
              <SurveyScale
                index={step}
                question={susItemTexts[step] ?? ""}
                error={errors.ratings?.[step]?.message}
                register={register}
                legendId="survey-step-heading"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {saveError ? (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-danger-50 px-4 py-3 text-sm text-destructive"
          >
            {saveError}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          {step > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-11 w-full px-5 sm:w-auto"
              disabled={isSubmitting}
              onClick={() => setStep((current) => Math.max(0, current - 1))}
            >
              <ArrowLeft aria-hidden="true" />
              Back
            </Button>
          ) : null}
          {onComments ? (
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="h-11 w-full px-5 text-base sm:w-auto"
            >
              {isSubmitting ? surveyCopy.saving : surveyCopy.submit}
            </Button>
          ) : (
            <Button
              type="button"
              size="lg"
              className="h-11 w-full px-5 sm:w-auto"
              disabled={!canContinue || isSubmitting}
              onClick={() => {
                void goNext();
              }}
            >
              {step === susItemTexts.length - 1 ? "Continue" : "Next statement"}
              <ArrowRight aria-hidden="true" />
            </Button>
          )}
        </div>
      </form>
    </MotionConfig>
  );
}

function CommentSection({
  errors,
  register,
}: {
  errors: FieldErrors<SurveyFormValues>;
  register: ReturnType<typeof useForm<SurveyFormValues>>["register"];
}) {
  return (
    <section aria-labelledby="survey-step-heading" className="flex flex-col gap-5">
      <div>
        <h2
          id="survey-step-heading"
          tabIndex={-1}
          className="scroll-mt-40 font-heading text-xl font-semibold tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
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
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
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
        <p id={errorId} className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
