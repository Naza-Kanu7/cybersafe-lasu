"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { authCopy } from "@/data/auth";
import { TextField } from "@/components/auth/auth-fields";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  forgotPasswordFormSchema,
  toForgotPasswordInput,
  type ForgotPasswordFormValues,
} from "@/lib/account-form";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const primaryLinkClass = cn(buttonVariants({ size: "lg" }), "h-11 w-full px-5 text-base sm:w-auto");

const textLinkClass =
  "inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function ForgotPasswordForm() {
  const requestPasswordReset = useAuthStore((state) => state.requestPasswordReset);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    if (done) {
      headingRef.current?.focus();
    }
  }, [done]);

  async function onSubmit(values: ForgotPasswordFormValues) {
    setSaveError(null);
    try {
      await requestPasswordReset(toForgotPasswordInput(values));
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : authCopy.saveError);
      return;
    }

    setDone(true);
  }

  if (done) {
    return (
      <section
        className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-6"
        aria-labelledby="forgot-result-heading"
      >
        <h2
          id="forgot-result-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {authCopy.forgotSuccessTitle}
        </h2>
        <p className="text-base leading-7">{authCopy.forgotSuccess}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/login" className={primaryLinkClass}>
            {authCopy.forgotBack}
          </Link>
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full bg-card px-5 text-base sm:w-auto"
            onClick={() => {
              setDone(false);
            }}
          >
            {authCopy.forgotAgain}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form
      className="flex flex-col gap-5 rounded-xl border border-border bg-card p-4 sm:p-6"
      noValidate
      aria-busy={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    >
      <TextField
        label={authCopy.emailLabel}
        hint={authCopy.emailHint}
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        registration={register("email")}
      />
      {saveError ? (
        <p role="alert" className="text-sm text-destructive">
          {saveError}
        </p>
      ) : null}
      <Button type="submit" disabled={isSubmitting} className="h-11 w-full px-5 text-base sm:w-auto">
        {isSubmitting ? authCopy.forgotSubmitting : authCopy.forgotSubmit}
      </Button>
      <p className="text-sm">
        <Link href="/login" className={textLinkClass}>
          {authCopy.forgotBack}
        </Link>
      </p>
    </form>
  );
}
