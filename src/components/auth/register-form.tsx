"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, LoaderCircle } from "lucide-react";
import { useForm, type FieldErrors } from "react-hook-form";
import { AuthAlert } from "@/components/auth/auth-alert";
import { PasswordField, TextField } from "@/components/auth/auth-fields";
import { authButtonClass, authInlineLinkClass, authQuietLinkClass } from "@/components/auth/auth-links";
import { ContinueAsGuestLink } from "@/components/auth/continue-as-guest";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { Button } from "@/components/ui/button";
import { authCopy } from "@/data/auth";
import { registerFormSchema, toRegisterInput, type RegisterFormValues } from "@/lib/auth-form";
import { safeNextPath } from "@/lib/auth-redirect";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export function RegisterForm() {
  const router = useRouter();
  const registerAccount = useAuthStore((state) => state.register);
  const requirementsId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef<1 | 2>(1);
  const [step, setStep] = useState<1 | 2>(1);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [matricNumber, setMatricNumber] = useState("");
  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    // Keep step 1 values when those inputs unmount on the password step.
    shouldUnregister: false,
    defaultValues: {
      name: "",
      email: "",
      matricNumber: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (previousStep.current === step) {
      return;
    }
    previousStep.current = step;
    headingRef.current?.focus();
  }, [step]);

  async function goToPasswordStep() {
    const valid = await trigger(["name", "email", "matricNumber"]);
    if (valid) {
      setStep(2);
    }
  }

  function onInvalid(formErrors: FieldErrors<RegisterFormValues>) {
    if (formErrors.name || formErrors.email || formErrors.matricNumber) {
      setStep(1);
    }
  }

  async function onSubmit(values: RegisterFormValues) {
    setSaveError(null);
    try {
      await registerAccount(toRegisterInput(values));
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : authCopy.saveError);
      return;
    }

    const next = new URLSearchParams(window.location.search).get("next");
    router.push(safeNextPath(next));
  }

  function onFormSubmit(event: FormEvent<HTMLFormElement>) {
    if (step === 1) {
      event.preventDefault();
      void goToPasswordStep();
      return;
    }

    void handleSubmit(onSubmit, onInvalid)(event);
  }

  return (
    <div>
      <p className="text-sm font-medium text-muted-foreground">Step {step} of 2</p>
      <div className="mt-3 flex gap-2" aria-hidden="true">
        <span className="h-1 flex-1 rounded-full bg-primary" />
        <span className={cn("h-1 flex-1 rounded-full", step === 2 ? "bg-primary" : "bg-neutral-200")} />
      </div>
      {step === 2 ? (
        <button
          type="button"
          className={`mt-4 -ml-1 inline-flex min-h-11 items-center gap-1 text-sm ${authInlineLinkClass}`}
          onClick={() => setStep(1)}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {authCopy.registerBack}
        </button>
      ) : null}
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 text-heading-lg font-semibold outline-none"
      >
        {step === 1 ? authCopy.createAccountTitle : authCopy.passwordStepTitle}
      </h1>
      <form
        className="mt-8 flex flex-col gap-5"
        noValidate
        aria-busy={isSubmitting}
        onSubmit={onFormSubmit}
      >
        {step === 1 ? (
          <>
            <TextField
              label={authCopy.nameLabel}
              hint={authCopy.nameHint}
              autoComplete="name"
              error={errors.name?.message}
              registration={register("name")}
              variant="auth"
            />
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
            <TextField
              label={authCopy.matricLabel}
              hint={authCopy.matricHint}
              autoComplete="off"
              error={errors.matricNumber?.message}
              registration={register("matricNumber", {
                onChange: (event) => {
                  setMatricNumber(event.target.value);
                },
              })}
              variant="auth"
            />
          </>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              <PasswordField
                label={authCopy.passwordLabel}
                autoComplete="new-password"
                error={errors.password?.message}
                registration={register("password", {
                  onChange: (event) => {
                    setPassword(event.target.value);
                  },
                })}
                describedBy={requirementsId}
                variant="auth"
              />
              <PasswordRequirements
                id={requirementsId}
                password={password}
                matricNumber={matricNumber}
              />
            </div>
            <PasswordField
              label={authCopy.confirmPasswordLabel}
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              registration={register("confirmPassword")}
              variant="auth"
            />
            <p className="text-sm leading-6 text-muted-foreground">{authCopy.temporaryNotice}</p>
            {saveError ? <AuthAlert message={saveError} /> : null}
          </>
        )}
        <Button type="submit" disabled={isSubmitting} className={authButtonClass}>
          {step === 2 && isSubmitting ? (
            <>
              <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
              {authCopy.submittingRegister}
            </>
          ) : step === 1 ? (
            authCopy.registerContinue
          ) : (
            authCopy.submitRegister
          )}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {authCopy.hasAccount}{" "}
        <Link href="/login" className={authInlineLinkClass}>
          {authCopy.loginLink}
        </Link>
      </p>
      <p className="mt-1 text-center">
        <ContinueAsGuestLink respectNext className={authQuietLinkClass}>
          Continue as guest
        </ContinueAsGuestLink>
      </p>
    </div>
  );
}
