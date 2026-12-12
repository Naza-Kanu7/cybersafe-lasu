"use client";

import { useId, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { authCopy, authFieldErrors } from "@/data/auth";
import { PasswordField } from "@/components/auth/auth-fields";
import { PasswordRequirements } from "@/components/auth/password-requirements";
import { Notice } from "@/components/layout/notice";
import { Button } from "@/components/ui/button";
import {
  changePasswordFormSchema,
  toChangePasswordInput,
  type ChangePasswordFormValues,
} from "@/lib/account-form";
import { useAuthStore } from "@/stores/auth-store";

export function ChangePasswordForm() {
  const user = useAuthStore((state) => state.user);
  const changePassword = useAuthStore((state) => state.changePassword);
  const requirementsId = useId();
  const matricNumber = user?.matricNumber ?? "";
  const [password, setPassword] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema(matricNumber)),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  if (!user) {
    return null;
  }

  async function onSubmit(values: ChangePasswordFormValues) {
    setSaveError(null);
    setSaved(false);
    try {
      await changePassword(toChangePasswordInput(values, matricNumber));
    } catch (error) {
      const message = error instanceof Error ? error.message : authCopy.saveError;
      if (
        message === authFieldErrors.currentPassword ||
        message === authFieldErrors.currentPasswordRequired
      ) {
        setError("currentPassword", { message });
        return;
      }
      if (
        message === authFieldErrors.passwordUnchanged ||
        message === authFieldErrors.passwordEdge ||
        message === authFieldErrors.passwordControls ||
        message === authFieldErrors.passwordLong ||
        message.startsWith("Password needs:")
      ) {
        setError("newPassword", { message });
        return;
      }
      setSaveError(message);
      return;
    }

    reset({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setPassword("");
    setSaved(true);
  }

  return (
    <section aria-labelledby="change-password-heading">
      <form
        className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        noValidate
        aria-busy={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div>
          <h2 id="change-password-heading" className="font-heading text-xl font-semibold tracking-tight">
            {authCopy.changePasswordTitle}
          </h2>
          <div className="mt-3 h-1 w-10 rounded-full bg-lasu-gold" aria-hidden="true" />
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{authCopy.changePasswordIntro}</p>
        </div>
        <PasswordField
          label={authCopy.currentPasswordLabel}
          autoComplete="current-password"
          variant="auth"
          error={errors.currentPassword?.message}
          registration={register("currentPassword", {
            onChange: () => {
              setSaved(false);
            },
          })}
        />
        <div className="flex flex-col gap-3">
          <PasswordField
            label={authCopy.newPasswordLabel}
            autoComplete="new-password"
            variant="auth"
            error={errors.newPassword?.message}
            describedBy={requirementsId}
            registration={register("newPassword", {
              onChange: (event) => {
                setPassword(event.target.value);
                setSaved(false);
              },
            })}
          />
          <PasswordRequirements id={requirementsId} password={password} matricNumber={matricNumber} />
        </div>
        <PasswordField
          label={authCopy.confirmNewPasswordLabel}
          autoComplete="new-password"
          variant="auth"
          error={errors.confirmPassword?.message}
          registration={register("confirmPassword", {
            onChange: () => {
              setSaved(false);
            },
          })}
        />
        {saveError ? (
          <Notice tone="danger" role="alert">
            {saveError}
          </Notice>
        ) : null}
        {saved ? <Notice tone="success">{authCopy.passwordChanged}</Notice> : null}
        <Button type="submit" disabled={isSubmitting} className="h-11 w-full px-5 text-base sm:w-auto">
          {isSubmitting ? authCopy.savingPassword : authCopy.savePassword}
        </Button>
      </form>
    </section>
  );
}
