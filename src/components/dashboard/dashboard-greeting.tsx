"use client";

import { LearnerBanner } from "@/components/auth/learner-banner";
import { useAuthStore } from "@/stores/auth-store";

function greetingFor(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) {
    return "Good morning";
  }
  if (hour < 17) {
    return "Good afternoon";
  }
  return "Good evening";
}

function firstNameOf(name: string): string {
  const trimmed = name.trim();
  const space = trimmed.indexOf(" ");
  return space === -1 ? trimmed : trimmed.slice(0, space);
}

export function DashboardGreeting() {
  const user = useAuthStore((state) => state.user);
  const firstName = user ? firstNameOf(user.name) : "";
  const greeting = greetingFor(new Date());
  const headline = firstName ? `${greeting}, ${firstName}` : greeting;

  return (
    <header className="flex flex-col gap-4">
      <div className="max-w-2xl">
        <h1>
          <span className="sr-only">Dashboard</span>
          <span
            suppressHydrationWarning
            className="block text-3xl font-semibold text-balance sm:text-4xl"
          >
            {headline}
          </span>
        </h1>
        <div className="mt-3 h-1 w-12 rounded-full bg-lasu-gold" aria-hidden="true" />
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Your progress, scores, badges, and what to do next. Saved in this browser.
        </p>
      </div>
      <LearnerBanner />
    </header>
  );
}
