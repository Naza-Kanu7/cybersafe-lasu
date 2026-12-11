"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  adminCopy,
  assessmentExportFilename,
  surveyExportFilename,
} from "@/data/admin";
import { downloadTextFile } from "@/lib/download-file";
import { formatSusScore } from "@/lib/sus-score";
import { adminService } from "@/services";
import type { AdminOverview, CompletionRate } from "@/types/admin";
import { Button } from "@/components/ui/button";

const AdminCharts = dynamic(
  () => import("@/components/admin/admin-charts").then((mod) => mod.AdminCharts),
  {
    ssr: false,
    loading: () => (
      <p role="status" className="text-base text-muted-foreground">
        {adminCopy.loadingCharts}
      </p>
    ),
  },
);

function courseRate(overview: AdminOverview): CompletionRate | null {
  return overview.milestones.find((item) => item.id === "course") ?? null;
}

function formatGain(pre: number | null, post: number | null): string {
  if (pre == null || post == null) {
    return adminCopy.notAvailable;
  }

  const gain = Math.round((post - pre) * 10) / 10;
  const text = formatSusScore(gain);
  return gain > 0 ? `+${text}` : text;
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="rounded-xl border border-border bg-card p-4">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{detail}</p>
    </article>
  );
}

export function AdminOverview() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<"assessment" | "survey" | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void adminService.getOverview().then(
      (next) => {
        if (!cancelled) {
          setOverview(next);
        }
      },
      (error: unknown) => {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : adminCopy.loadingOverview);
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, []);

  async function exportFile(kind: "assessment" | "survey") {
    setExportError(null);
    setExporting(kind);
    try {
      if (kind === "assessment") {
        const csv = await adminService.assessmentResultsCsv();
        downloadTextFile(assessmentExportFilename, csv, "text/csv;charset=utf-8");
      } else {
        const csv = await adminService.surveyResponsesCsv();
        downloadTextFile(surveyExportFilename, csv, "text/csv;charset=utf-8");
      }
    } catch (error) {
      setExportError(error instanceof Error ? error.message : adminCopy.exportError);
    } finally {
      setExporting(null);
    }
  }

  if (loadError) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {loadError}
      </p>
    );
  }

  if (!overview) {
    return (
      <p role="status" className="text-base text-muted-foreground">
        {adminCopy.loadingOverview}
      </p>
    );
  }

  const course = courseRate(overview);
  const courseValue = course ? `${course.percentage}%` : adminCopy.notAvailable;
  const courseDetail = course
    ? `${course.completed} of ${course.total} ${adminCopy.ofParticipants}`
    : adminCopy.notAvailable;

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat
          label={adminCopy.participants}
          value={String(overview.participantCount)}
          detail={adminCopy.participantsDetail}
        />
        <Stat label={adminCopy.courseCompletion} value={courseValue} detail={courseDetail} />
        <Stat
          label={adminCopy.preAverage}
          value={overview.preAverage == null ? adminCopy.notAvailable : `${formatSusScore(overview.preAverage)}%`}
          detail={`${overview.preCount} of ${overview.participantCount} ${adminCopy.ofParticipants}`}
        />
        <Stat
          label={adminCopy.postAverage}
          value={overview.postAverage == null ? adminCopy.notAvailable : `${formatSusScore(overview.postAverage)}%`}
          detail={`${overview.postCount} of ${overview.participantCount} ${adminCopy.ofParticipants}`}
        />
        <Stat
          label={adminCopy.susAverage}
          value={overview.averageSusScore == null ? adminCopy.notAvailable : formatSusScore(overview.averageSusScore)}
          detail={`${overview.susResponseCount} ${adminCopy.responses}`}
        />
        <Stat
          label={adminCopy.gain}
          value={formatGain(overview.preAverage, overview.postAverage)}
          detail={adminCopy.gainDetail}
        />
      </div>
      <section aria-labelledby="export-heading" className="flex flex-col gap-4">
        <div>
          <h2 id="export-heading" className="text-xl font-semibold tracking-tight">
            {adminCopy.exportTitle}
          </h2>
          <p className="mt-2 text-base leading-7 text-muted-foreground">{adminCopy.exportIntro}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            className="h-11 px-4"
            disabled={exporting !== null}
            aria-busy={exporting === "assessment"}
            onClick={() => {
              void exportFile("assessment");
            }}
          >
            {exporting === "assessment" ? adminCopy.exporting : adminCopy.exportAssessments}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 bg-card px-4"
            disabled={exporting !== null}
            aria-busy={exporting === "survey"}
            onClick={() => {
              void exportFile("survey");
            }}
          >
            {exporting === "survey" ? adminCopy.exporting : adminCopy.exportSurvey}
          </Button>
        </div>
        {exportError ? (
          <p role="alert" className="text-sm text-destructive">
            {exportError}
          </p>
        ) : null}
      </section>
      <AdminCharts overview={overview} />
    </div>
  );
}
