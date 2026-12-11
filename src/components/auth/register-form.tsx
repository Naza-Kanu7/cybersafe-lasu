"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { authCopy } from "@/data/auth";
import { ContinueAsGuestLink } from "@/components/auth/continue-as-guest";
import { PasswordField, TextField } from "@/components/auth/auth-fields";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { Button, buttonVariants } from "@/components/ui/button";
import { registerFormSchema, toRegisterInput, type RegisterFormValues } from "@/lib/auth-form";
import { safeNextPath } from "@/lib/auth-redirect";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const secondaryLinkClass = cn(
  buttonVariants({ variant: "outline", size: "lg" }),
  "h-11 w-full bg-card px-5 text-base sm:w-auto",
);

export function RegisterForm() {
  const router = useRouter();
  const registerAccount = useAuthStore((state) => state.register);
  const requirementsId = useId();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [matricNumber, setMatricNumber] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: "",
      email: "",
      matricNumber: "",
      password: "",
      confirmPassword: "",
    },
  });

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

  return (
    <div className="flex flex-col gap-6">
      <form
        className="flex flex-col gap-5 rounded-xl border border-border bg-card p-4 sm:p-6"
        noValidate
        aria-busy={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
      >
        <TextField
          label={authCopy.nameLabel}
          hint={authCopy.nameHint}
          autoComplete="name"
          error={errors.name?.message}
          registration={register("name")}
        />
        <TextField
          label={authCopy.emailLabel}
          hint={authCopy.emailHint}
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          registration={register("email")}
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
        />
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
        />
        <p className="text-sm leading-6 text-muted-foreground">{authCopy.temporaryNotice}</p>
        {saveError ? (
          <p role="alert" className="text-sm text-destructive">
            {saveError}
          </p>
        ) : null}
        <Button type="submit" disabled={isSubmitting} className="h-11 w-full px-5 text-base sm:w-auto">
          {isSubmitting ? authCopy.submittingRegister : authCopy.submitRegister}
        </Button>
        <p className="text-sm text-muted-foreground">
          {authCopy.hasAccount}{" "}
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {authCopy.loginLink}
          </Link>
        </p>
      </form>
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">{authCopy.orDivider}</p>
        <ContinueAsGuestLink respectNext className={secondaryLinkClass} />
      </div>
    </div>
  );
}
