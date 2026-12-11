"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { authCopy, authFieldErrors } from "@/data/auth";
import { TextField } from "@/components/auth/auth-fields";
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
    <section aria-labelledby="profile-details-heading" className="max-w-xl">
      <h2 id="profile-details-heading" className="text-xl font-semibold tracking-tight">
        Your details
      </h2>
      <form
        className="mt-4 flex flex-col gap-5 rounded-xl border border-border bg-card p-4 sm:p-6"
        noValidate
        aria-busy={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div>
          <p className="text-base font-medium">{authCopy.emailLabel}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{authCopy.emailLockedHint}</p>
          <p className="mt-2 text-base break-all">{user.email}</p>
        </div>
        <TextField
          label={authCopy.nameLabel}
          hint={authCopy.nameHint}
          autoComplete="name"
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
          error={errors.matricNumber?.message}
          registration={register("matricNumber", {
            onChange: () => {
              setSaved(false);
            },
          })}
        />
        <p className="text-sm leading-6 text-muted-foreground">{authCopy.temporaryNotice}</p>
        {saveError ? (
          <p role="alert" className="text-sm text-destructive">
            {saveError}
          </p>
        ) : null}
        {saved ? (
          <p role="status" className="text-sm font-medium text-primary">
            {authCopy.profileSaved}
          </p>
        ) : null}
        <Button type="submit" disabled={isSubmitting} className="h-11 w-full px-5 text-base sm:w-auto">
          {isSubmitting ? authCopy.savingProfile : authCopy.saveProfile}
        </Button>
      </form>
    </section>
  );
}
