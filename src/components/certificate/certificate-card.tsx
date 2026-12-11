"use client";

import Image from "next/image";
import { certificateCopy } from "@/data/certificate";
import type { CertificateReady, CertificateScore } from "@/lib/certificate";

type CertificateCardProps = {
  certificate: CertificateReady;
};

export function CertificateCard({ certificate }: CertificateCardProps) {
  return (
    <article
      aria-labelledby="certificate-document-title"
      className="border-4 border-lasu-blue bg-card p-1.5 sm:p-2"
    >
      <div className="border-2 border-lasu-gold">
        <div className="h-2 bg-lasu-blue" aria-hidden="true" />
        <div className="flex flex-col items-center px-4 py-8 text-center sm:px-10 sm:py-10">
          <Image
            src="/lasu-logo.png"
            alt=""
            width={72}
            height={72}
            className="size-16 rounded-full"
          />
          <p className="mt-4 text-sm font-semibold tracking-wide text-lasu-blue uppercase">
            {certificateCopy.institution}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{certificateCopy.programme}</p>
          <p
            id="certificate-document-title"
            className="mt-5 font-heading text-3xl font-semibold tracking-tight text-lasu-blue-deep sm:text-4xl"
          >
            {certificateCopy.documentTitle}
          </p>
          <div className="mt-4 h-1 w-16 rounded-full bg-lasu-gold" aria-hidden="true" />
          <p className="mt-6 text-sm text-muted-foreground">{certificateCopy.certifies}</p>
          <p className="mt-2 max-w-full font-heading text-3xl font-semibold tracking-tight break-words text-lasu-blue-deep sm:text-4xl">
            {certificate.studentName}
          </p>
          <p className="mt-4 max-w-xl text-base leading-7">{certificateCopy.statement}</p>
          <p className="mt-6 text-sm text-muted-foreground">{certificateCopy.dateLabel}</p>
          <p className="mt-1 text-base font-semibold">{certificate.issuedOnLabel}</p>
          <ScoreList certificate={certificate} />
        </div>
        <div className="h-2 bg-lasu-blue" aria-hidden="true" />
      </div>
    </article>
  );
}

function ScoreList({ certificate }: { certificate: CertificateReady }) {
  return (
    <section aria-labelledby="certificate-scores-heading" className="mt-8 w-full max-w-xl text-left">
      <h2 id="certificate-scores-heading" className="text-lg font-semibold tracking-tight">
        {certificateCopy.scoresTitle}
      </h2>
      <ScoreGroup scores={certificate.assessments} />
      {certificate.quizzes.length > 0 ? (
        <>
          <h3 className="mt-6 text-base font-semibold">{certificateCopy.quizzesTitle}</h3>
          <ScoreGroup scores={certificate.quizzes} />
        </>
      ) : null}
    </section>
  );
}

function ScoreGroup({ scores }: { scores: readonly CertificateScore[] }) {
  return (
    <ul className="mt-2 list-none">
      {scores.map((score) => (
        <li
          key={score.id}
          className="flex flex-col gap-0.5 border-t border-border py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
        >
          <span className="font-medium">{score.label}</span>
          <span className="flex flex-wrap items-baseline gap-x-3 sm:ml-auto">
            <span className="text-lg font-semibold tabular-nums tracking-tight">{score.percentage}%</span>
            <span className="text-sm text-muted-foreground">{score.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
