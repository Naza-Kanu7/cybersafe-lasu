"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { AuthAlert } from "@/components/auth/auth-alert";
import { TextField } from "@/components/auth/auth-fields";
import { authButtonClass, authInlineLinkClass } from "@/components/auth/auth-links";
import { Button, buttonVariants } from "@/components/ui/button";
import { authCopy } from "@/data/auth";
import {
  forgotPasswordFormSchema,
  toForgotPasswordInput,
  type ForgotPasswordFormValues,
} from "@/lib/account-form";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export function ForgotPasswordForm() {
  const requestPasswordReset = useAuthStore((state) => state.requestPasswordReset);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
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
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    headingRef.current?.focus();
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
      <section aria-labelledby="forgot-result-heading">
        <h1
          id="forgot-result-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-heading-lg font-semibold outline-none"
        >
          {authCopy.forgotSuccessTitle}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{authCopy.forgotSuccess}</p>
        <div className="mt-8 flex flex-col gap-3">
          <Link href="/login" className={cn(buttonVariants(), authButtonClass)}>
            {authCopy.forgotBack}
          </Link>
          <Button
            type="button"
            variant="outline"
            className={authButtonClass}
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
    <div>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-heading-lg font-semibold outline-none"
      >
        {authCopy.resetTitle}
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{authCopy.forgotIntro}</p>
      <form
        className="mt-8 flex flex-col gap-5"
        noValidate
        aria-busy={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
      >
        <TextField
          label={authCopy.emailLabel}
          hint={authCopy.emailHint}
          type="email"
          autoComplete="email"
          placeholder="name@email.com"
          error={errors.email?.message}
          registration={register("email")}
          variant="auth"
        />
        {saveError ? <AuthAlert message={saveError} /> : null}
        <Button type="submit" disabled={isSubmitting} className={authButtonClass}>
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
              {authCopy.forgotSubmitting}
            </>
          ) : (
            authCopy.forgotSubmit
          )}
        </Button>
        <p className="text-center text-sm">
          <Link href="/login" className={`inline-flex min-h-11 items-center ${authInlineLinkClass}`}>
            {authCopy.forgotBack}
          </Link>
        </p>
      </form>
    </div>
  );
}
