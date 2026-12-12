"use client";

import { motion, useReducedMotion } from "framer-motion";
import { authCopy } from "@/data/auth";
import { userInitials } from "@/components/auth/account-session";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { User } from "@/types/user";

type ProfileHeroProps = {
  user: User;
  earned: number | null;
  total: number | null;
};

export function ProfileHero({ user, earned, total }: ProfileHeroProps) {
  const reduce = useReducedMotion() === true;
  const hasBadge = earned !== null && earned > 0;

  return (
    <motion.header
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      <div className="relative h-28 bg-gradient-to-br from-lasu-blue-800 via-lasu-blue-700 to-lasu-blue-600 sm:h-32">
        <div className="absolute inset-x-0 bottom-0 h-1 bg-lasu-gold" aria-hidden="true" />
      </div>
      <div className="px-5 pb-6 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div
            aria-hidden="true"
            className={cn(
              "relative z-10 -mt-10 flex size-20 shrink-0 items-center justify-center rounded-full border-4 border-card bg-primary font-heading text-2xl font-semibold text-primary-foreground shadow-md sm:-mt-12 sm:size-24",
              hasBadge && "ring-2 ring-lasu-gold",
            )}
          >
            {userInitials(user.name)}
          </div>
          <div className="min-w-0 flex-1 sm:pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-primary">{authCopy.profileTitle}</p>
              <Badge variant={user.role === "admin" ? "gold" : "info"}>
                {user.role === "admin" ? authCopy.adminRole : authCopy.studentRole}
              </Badge>
              {earned !== null && total !== null ? (
                <p className="rounded-full bg-lasu-gold-100 px-3 py-1 text-sm font-semibold text-lasu-gold-800">
                  {earned} of {total} {authCopy.badgesTitle.toLowerCase()}
                </p>
              ) : null}
            </div>
            <h1 className="mt-1 font-heading text-3xl font-semibold text-balance sm:text-4xl">{user.name}</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{authCopy.profileIntro}</p>
          </div>
        </div>
        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-neutral-50 px-4 py-3">
            <dt className="text-muted-foreground">{authCopy.emailLabel}</dt>
            <dd className="mt-1 font-medium break-all">{user.email}</dd>
          </div>
          <div className="rounded-xl bg-neutral-50 px-4 py-3">
            <dt className="text-muted-foreground">{authCopy.matricLabel}</dt>
            <dd className="mt-1 font-medium tabular-nums">{user.matricNumber}</dd>
          </div>
        </dl>
      </div>
    </motion.header>
  );
}
