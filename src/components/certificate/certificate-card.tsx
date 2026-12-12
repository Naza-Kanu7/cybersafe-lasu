import Image from "next/image";
import { certificateCopy } from "@/data/certificate";
import { cn } from "@/lib/utils";
import type { CertificateReady, CertificateScore } from "@/lib/certificate";

type CertificateCardProps = {
  certificate: CertificateReady;
};

export function CertificateCard({ certificate }: CertificateCardProps) {
  return (
    <article
      aria-labelledby="certificate-document-title"
      className="bg-card shadow-xl print:break-inside-avoid print:shadow-none"
      style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
    >
      <div className="border-[10px] border-lasu-gold p-1.5 sm:border-[12px] sm:p-2">
        <div className="border-2 border-lasu-blue p-1">
          <div className="relative border border-lasu-gold px-4 py-8 text-center sm:px-10 sm:py-10">
            <CornerMarks />
            <div className="mx-auto w-fit rounded-full border-2 border-lasu-gold p-1">
              <Image
                src="/lasu-logo.png"
                alt=""
                width={72}
                height={72}
                className="size-16 rounded-full"
              />
            </div>
            <p className="mt-4 text-sm font-semibold tracking-[0.16em] text-lasu-blue uppercase">
              {certificateCopy.institution}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{certificateCopy.programme}</p>
            <p
              id="certificate-document-title"
              className="mt-5 font-serif text-3xl font-semibold tracking-tight text-lasu-blue-deep sm:text-5xl"
            >
              {certificateCopy.documentTitle}
            </p>
            <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-lasu-gold" aria-hidden="true" />
            <div className="mt-6 flex justify-center">
              <CertificateSeal />
            </div>
            <p className="mt-5 text-sm tracking-wide text-muted-foreground uppercase">
              {certificateCopy.certifies}
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold tracking-tight break-words text-lasu-blue-deep sm:text-4xl">
              {certificate.studentName}
            </p>
            <div className="mx-auto mt-3 h-px w-40 bg-lasu-gold" aria-hidden="true" />
            <p className="mx-auto mt-4 max-w-xl text-base leading-7">{certificateCopy.statement}</p>
            <p className="mt-6 text-sm tracking-wide text-muted-foreground uppercase">
              {certificateCopy.dateLabel}
            </p>
            <p className="mt-1 text-base font-semibold text-lasu-blue">{certificate.issuedOnLabel}</p>
            <ScoreList certificate={certificate} />
          </div>
        </div>
      </div>
    </article>
  );
}

function CornerMarks() {
  const mark = "absolute size-2.5 rotate-45 bg-lasu-gold";

  return (
    <div aria-hidden="true">
      <span className={cn(mark, "top-3 left-3")} />
      <span className={cn(mark, "top-3 right-3")} />
      <span className={cn(mark, "bottom-3 left-3")} />
      <span className={cn(mark, "bottom-3 right-3")} />
    </div>
  );
}

function CertificateSeal() {
  return (
    <svg viewBox="0 0 120 120" className="size-24 sm:size-28" aria-hidden="true">
      <circle cx="60" cy="60" r="57" className="fill-lasu-gold" />
      <circle cx="60" cy="60" r="51" className="fill-card" />
      <circle cx="60" cy="60" r="47" className="fill-lasu-blue" />
      <circle
        cx="60"
        cy="60"
        r="41"
        fill="none"
        strokeWidth="1.25"
        className="stroke-lasu-gold"
      />
      <path
        d="M60 30.5 64.2 39.1 73.6 40.5 66.8 47.1 68.4 56.4 60 52 51.6 56.4 53.2 47.1 46.4 40.5 55.8 39.1 Z"
        className="fill-lasu-gold"
      />
      <text
        x="60"
        y="74"
        textAnchor="middle"
        className="fill-primary-foreground"
        style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.14em" }}
      >
        LASU
      </text>
      <text
        x="60"
        y="86"
        textAnchor="middle"
        className="fill-lasu-gold"
        style={{ fontSize: 6.5, letterSpacing: "0.18em" }}
      >
        CYBERSAFE
      </text>
    </svg>
  );
}

function ScoreList({ certificate }: { certificate: CertificateReady }) {
  const split = certificate.quizzes.length > 0;

  return (
    <section
      aria-labelledby="certificate-scores-heading"
      className="mt-8 w-full rounded-xl bg-lasu-blue-50/70 px-4 py-4 text-left sm:px-5"
    >
      <div className={cn("grid gap-6", split && "sm:grid-cols-2")}>
        <div>
          <h2 id="certificate-scores-heading" className="font-heading text-lg font-semibold tracking-tight">
            {certificateCopy.scoresTitle}
          </h2>
          <ScoreGroup scores={certificate.assessments} />
        </div>
        {split ? (
          <div>
            <h3 className="font-heading text-base font-semibold">{certificateCopy.quizzesTitle}</h3>
            <ScoreGroup scores={certificate.quizzes} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ScoreGroup({ scores }: { scores: readonly CertificateScore[] }) {
  return (
    <ul className="mt-2 list-none">
      {scores.map((score) => (
        <li
          key={score.id}
          className="flex flex-col gap-0.5 border-t border-lasu-blue-200 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
        >
          <span className="font-medium">{score.label}</span>
          <span className="flex flex-wrap items-baseline gap-x-3 sm:ml-auto">
            <span className="text-lg font-semibold text-lasu-blue tabular-nums tracking-tight">
              {score.percentage}%
            </span>
            <span className="text-sm text-muted-foreground">{score.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
