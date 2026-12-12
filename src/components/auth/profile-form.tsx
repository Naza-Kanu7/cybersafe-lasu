"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { authCopy, authFieldErrors } from "@/data/auth";
import { TextField } from "@/components/auth/auth-fields";
import { Notice } from "@/components/layout/notice";
import { Button } from "@/components/ui/button";
import { profileFormSchema, toUpdateProfileInput, type ProfileFormValues } from "@/lib/account-form";
import { useAuthStore } from "@/stores/auth-store";

export function ProfileForm() {
  const user = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: user?.name ?? "",
      matricNumber: user?.matricNumber ?? "",
    },
  });

  if (!user) {
    return null;
  }

  async function onSubmit(values: ProfileFormValues) {
    setSaveError(null);
    setSaved(false);
    const input = toUpdateProfileInput(values);
    try {
      await updateProfile(input);
    } catch (error) {
      const message = error instanceof Error ? error.message : authCopy.saveError;
      if (message === authFieldErrors.name) {
        setError("name", { message });
        return;
      }
      if (message === authFieldErrors.matric || message === authFieldErrors.matricTaken) {
        setError("matricNumber", { message });
        return;
      }
      setSaveError(message);
      return;
    }

    reset({ name: input.name, matricNumber: input.matricNumber });
    setSaved(true);
  }

  return (
    <section aria-labelledby="profile-details-heading">
      <form
        className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        noValidate
        aria-busy={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div>
          <h2 id="profile-details-heading" className="font-heading text-xl font-semibold tracking-tight">
            Your details
          </h2>
          <div className="mt-3 h-1 w-10 rounded-full bg-lasu-gold" aria-hidden="true" />
        </div>
        <div className="rounded-xl bg-neutral-50 px-4 py-3">
          <p className="text-sm font-medium">{authCopy.emailLabel}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{authCopy.emailLockedHint}</p>
          <p className="mt-2 text-sm font-medium break-all">{user.email}</p>
        </div>
        <TextField
          label={authCopy.nameLabel}
          hint={authCopy.nameHint}
          autoComplete="name"
          variant="auth"
          error={errors.name?.message}
          registration={register("name", {
            onChange: () => {
              setSaved(false);
            },
          })}
        />
        <TextField
          label={authCopy.matricLabel}
          hint={authCopy.matricHint}
          inputMode="numeric"
          autoComplete="off"
          variant="auth"
          error={errors.matricNumber?.message}
          registration={register("matricNumber", {
            onChange: () => {
              setSaved(false);
            },
          })}
        />
        <p className="text-sm leading-6 text-muted-foreground">{authCopy.temporaryNotice}</p>
        {saveError ? (
          <Notice tone="danger" role="alert">
            {saveError}
          </Notice>
        ) : null}
        {saved ? <Notice tone="success">{authCopy.profileSaved}</Notice> : null}
        <Button type="submit" disabled={isSubmitting} className="h-11 w-full px-5 text-base sm:w-auto">
          {isSubmitting ? authCopy.savingProfile : authCopy.saveProfile}
        </Button>
      </form>
    </section>
  );
}
