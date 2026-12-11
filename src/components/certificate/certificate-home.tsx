"use client";

import Link from "next/link";
import { CertificateCard } from "@/components/certificate/certificate-card";
import { CertificateDownload } from "@/components/certificate/certificate-download";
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
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{certificateCopy.title}</h1>
      </header>
      {waiting ? (
        <p role="status" className="text-base text-muted-foreground">
          {certificateCopy.loading}
        </p>
      ) : null}
      {dashboard.loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {dashboard.loadError}
        </p>
      ) : null}
      {dashboard.assessmentError ? (
        <p role="alert" className="text-sm text-destructive">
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
    <div className="flex max-w-3xl flex-col gap-6">
      <p className="max-w-2xl text-base leading-7 text-muted-foreground">{certificateCopy.readyIntro}</p>
      <CertificateCard certificate={view} />
      <CertificateDownload certificate={view} />
      <p className="max-w-2xl text-base leading-7">
        <Link
          href={feedbackPath}
          className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {surveyCopy.promptLink}
        </Link>
      </p>
      {view.guest ? (
        <p className="max-w-2xl text-base leading-7">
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
      <p className="text-base leading-7">{summary}</p>
      {requirements.length > 0 ? (
        <section aria-labelledby="certificate-requirements-heading">
          <h2 id="certificate-requirements-heading" className="text-xl font-semibold tracking-tight">
            {certificateCopy.requirementsTitle}
          </h2>
          <ul className="mt-3 flex list-none flex-col">
            {requirements.map((item) => (
              <li key={item.id} className="border-t border-border">
                <Link
                  href={item.href}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-md px-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="font-medium">{item.label}</span>
                  <span className="text-sm text-muted-foreground">{item.statusLabel}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
