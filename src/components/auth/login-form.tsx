"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { authCopy } from "@/data/auth";
import { ContinueAsGuestLink } from "@/components/auth/continue-as-guest";
import { DemoAdminNote } from "@/components/auth/demo-admin-note";
import { PasswordField, TextField } from "@/components/auth/auth-fields";
import { Button, buttonVariants } from "@/components/ui/button";
import { loginFormSchema, toLoginInput, type LoginFormValues } from "@/lib/auth-form";
import { safeNextPath } from "@/lib/auth-redirect";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const secondaryLinkClass = cn(
  buttonVariants({ variant: "outline", size: "lg" }),
  "h-11 w-full bg-card px-5 text-base sm:w-auto",
);

export function LoginForm() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [saveError, setSaveError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setSaveError(null);
    try {
      await login(toLoginInput(values));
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
          label={authCopy.emailLabel}
          hint={authCopy.emailHint}
          type="email"
          autoComplete="username"
          error={errors.email?.message}
          registration={register("email")}
        />
        <PasswordField
          label={authCopy.passwordLabel}
          autoComplete="current-password"
          error={errors.password?.message}
          registration={register("password")}
        />
        <p className="text-sm">
          <Link
            href="/forgot-password"
            className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {authCopy.forgotLink}
          </Link>
        </p>
        {saveError ? (
          <p role="alert" className="text-sm text-destructive">
            {saveError}
          </p>
        ) : null}
        <Button type="submit" disabled={isSubmitting} className="h-11 w-full px-5 text-base sm:w-auto">
          {isSubmitting ? authCopy.submittingLogin : authCopy.submitLogin}
        </Button>
        <p className="text-sm text-muted-foreground">
          {authCopy.noAccount}{" "}
          <Link
            href="/register"
            className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {authCopy.registerLink}
          </Link>
        </p>
      </form>
      <DemoAdminNote />
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">{authCopy.orDivider}</p>
        <ContinueAsGuestLink respectNext className={secondaryLinkClass} />
      </div>
    </div>
  );
}
