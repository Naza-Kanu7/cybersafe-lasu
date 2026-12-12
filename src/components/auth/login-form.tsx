"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { AuthAlert } from "@/components/auth/auth-alert";
import { PasswordField, TextField } from "@/components/auth/auth-fields";
import { authButtonClass, authInlineLinkClass, authQuietLinkClass } from "@/components/auth/auth-links";
import { ContinueAsGuestLink } from "@/components/auth/continue-as-guest";
import { Button } from "@/components/ui/button";
import { authCopy } from "@/data/auth";
import { loginFormSchema, toLoginInput, type LoginFormValues } from "@/lib/auth-form";
import { safeNextPath } from "@/lib/auth-redirect";
import { useAuthStore } from "@/stores/auth-store";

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
    <div>
      <h1 className="text-heading-lg font-semibold">{authCopy.welcomeTitle}</h1>
      <form
        className="mt-8 flex flex-col gap-5"
        noValidate
        aria-busy={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
      >
        <TextField
          label={authCopy.emailLabel}
          type="email"
          autoComplete="username"
          placeholder="name@email.com"
          error={errors.email?.message}
          registration={register("email")}
          variant="auth"
        />
        <PasswordField
          label={authCopy.passwordLabel}
          autoComplete="current-password"
          error={errors.password?.message}
          registration={register("password")}
          variant="auth"
          headerAction={
            <Link
              href="/forgot-password"
              className={`inline-flex min-h-11 items-center text-sm ${authInlineLinkClass}`}
            >
              {authCopy.forgotLink}
            </Link>
          }
        />
        {saveError ? <AuthAlert message={saveError} /> : null}
        <Button type="submit" disabled={isSubmitting} className={authButtonClass}>
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
              {authCopy.submittingLogin}
            </>
          ) : (
            authCopy.submitLogin
          )}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {authCopy.noAccount}{" "}
        <Link href="/register" className={authInlineLinkClass}>
          {authCopy.registerLink}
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
