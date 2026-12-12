"use client";

import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { CertificateCard } from "@/components/certificate/certificate-card";
import { CertificateDownload } from "@/components/certificate/certificate-download";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/layout/skeleton";
import { StatusChip } from "@/components/learning/status-chip";
import { certificateCopy } from "@/data/certificate";
import { surveyCopy } from "@/data/survey";
import { useDashboard } from "@/hooks/use-dashboard";
import {
  buildCertificate,
  type CertificateModuleRef,
  type CertificateRequirement,
} from "@/lib/certificate";
import { feedbackPath } from "@/lib/learning-paths";
import { useAuthStore } from "@/stores/auth-store";

type CertificateHomeProps = {
  modules: readonly CertificateModuleRef[];
};

export function CertificateHome({ modules }: CertificateHomeProps) {
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const dashboard = useDashboard();

  const waiting = !dashboard.ready || (status === "authenticated" && !user);
  const progressReady = dashboard.overall !== null && dashboard.progress !== null;
  const scoresReady = dashboard.scoresLoaded && dashboard.assessmentError === null;
  const view =
    !waiting && progressReady && scoresReady && dashboard.overall && dashboard.progress
      ? buildCertificate({
          modules,
          overall: dashboard.overall,
          progress: dashboard.progress,
          quizAttempts: dashboard.quizAttempts,
          pre: dashboard.pre,
          post: dashboard.post,
          studentName: status === "authenticated" ? (user?.name ?? null) : null,
        })
      : null;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader className="print:hidden" kicker="Your record" title={certificateCopy.title} />
      {waiting ? (
        <div role="status" className="flex max-w-3xl flex-col gap-3 print:hidden">
          <p className="text-sm text-muted-foreground">{certificateCopy.loading}</p>
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-[28rem] w-full" />
        </div>
      ) : null}
      {dashboard.loadError ? (
        <p
          role="alert"
          className="max-w-2xl rounded-xl border border-destructive/30 bg-danger-50 px-4 py-3 text-sm text-destructive print:hidden"
        >
          {dashboard.loadError}
        </p>
      ) : null}
      {dashboard.assessmentError ? (
        <p
          role="alert"
          className="max-w-2xl rounded-xl border border-destructive/30 bg-danger-50 px-4 py-3 text-sm text-destructive print:hidden"
        >
          {dashboard.assessmentError}
        </p>
      ) : null}
      {view ? <CertificateBody view={view} /> : null}
    </div>
  );
}

function CertificateBody({
  view,
}: {
  view: ReturnType<typeof buildCertificate>;
}) {
  if (view.status === "locked") {
    return <LockedCertificate summary={view.summary} requirements={view.requirements} />;
  }

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <p className="flex max-w-2xl items-start gap-3 text-base leading-7 text-muted-foreground print:hidden">
        <CircleCheck className="mt-1 size-5 shrink-0 text-success-700" aria-hidden="true" />
        <span>{certificateCopy.readyIntro}</span>
      </p>
      <CertificateCard certificate={view} />
      <div className="print:hidden">
        <CertificateDownload certificate={view} />
      </div>
      <p className="max-w-2xl text-base leading-7 print:hidden">
        <Link
          href={feedbackPath}
          className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {surveyCopy.promptLink}
        </Link>
      </p>
      {view.guest ? (
        <p className="max-w-2xl text-base leading-7 print:hidden">
          {certificateCopy.guestNote}{" "}
          <Link
            href="/register"
            className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {certificateCopy.register}
          </Link>
        </p>
      ) : null}
    </div>
  );
}

function LockedCertificate({
  summary,
  requirements,
}: {
  summary: string;
  requirements: readonly CertificateRequirement[];
}) {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <p className="rounded-2xl border border-border bg-card p-5 text-base leading-7 shadow-sm">
        {summary}
      </p>
      {requirements.length > 0 ? (
        <section aria-labelledby="certificate-requirements-heading">
          <h2
            id="certificate-requirements-heading"
            className="font-heading text-xl font-semibold tracking-tight"
          >
            {certificateCopy.requirementsTitle}
          </h2>
          <ul className="mt-4 flex list-none flex-col gap-3">
            {requirements.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-lasu-blue-50 active:shadow-xs"
                >
                  <span className="font-medium">{item.label}</span>
                  <StatusChip
                    status={item.met ? "complete" : "not-started"}
                    label={item.statusLabel}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
