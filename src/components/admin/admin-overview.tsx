"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ClipboardCheck, ClipboardList, Download, Gauge, TrendingUp, Users } from "lucide-react";
import {
  adminCopy,
  assessmentExportFilename,
  surveyExportFilename,
} from "@/data/admin";
import { AdminAlert } from "@/components/admin/admin-status";
import { SectionHeading } from "@/components/layout/section-heading";
import { Skeleton } from "@/components/layout/skeleton";
import { StatCard } from "@/components/layout/stat-card";
import { Button } from "@/components/ui/button";
import { downloadTextFile } from "@/lib/download-file";
import { formatSusScore } from "@/lib/sus-score";
import { adminService } from "@/services";
import type { AdminOverview, CompletionRate } from "@/types/admin";

const AdminCharts = dynamic(
  () => import("@/components/admin/admin-charts").then((mod) => mod.AdminCharts),
  {
    ssr: false,
    loading: () => (
      <div role="status" className="grid gap-4 lg:grid-cols-2">
        <p className="sr-only">{adminCopy.loadingCharts}</p>
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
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
    return <AdminAlert message={loadError} />;
  }

  if (!overview) {
    return (
      <div role="status">
        <p className="sr-only">{adminCopy.loadingOverview}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-36 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const course = courseRate(overview);
  const courseValue = course ? `${course.percentage}%` : adminCopy.notAvailable;
  const courseDetail = course
    ? `${course.completed} of ${course.total} ${adminCopy.ofParticipants}`
    : adminCopy.notAvailable;
  const gain = formatGain(overview.preAverage, overview.postAverage);

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label={adminCopy.participants}
          value={String(overview.participantCount)}
          hint={adminCopy.participantsDetail}
          icon={<Users className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label={adminCopy.courseCompletion}
          value={courseValue}
          hint={courseDetail}
          icon={<ClipboardCheck className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label={adminCopy.preAverage}
          value={overview.preAverage == null ? adminCopy.notAvailable : `${formatSusScore(overview.preAverage)}%`}
          hint={`${overview.preCount} of ${overview.participantCount} ${adminCopy.ofParticipants}`}
          icon={<ClipboardList className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label={adminCopy.postAverage}
          value={overview.postAverage == null ? adminCopy.notAvailable : `${formatSusScore(overview.postAverage)}%`}
          hint={`${overview.postCount} of ${overview.participantCount} ${adminCopy.ofParticipants}`}
          icon={<ClipboardCheck className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label={adminCopy.susAverage}
          value={overview.averageSusScore == null ? adminCopy.notAvailable : formatSusScore(overview.averageSusScore)}
          hint={`${overview.susResponseCount} ${adminCopy.responses}`}
          icon={<Gauge className="size-4" aria-hidden="true" />}
        />
        <StatCard
          label={adminCopy.gain}
          value={gain}
          hint={adminCopy.gainDetail}
          tone={gain.startsWith("+") ? "gold" : "default"}
          icon={<TrendingUp className="size-4" aria-hidden="true" />}
        />
      </div>
      <section aria-labelledby="export-heading" className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <SectionHeading id="export-heading" title={adminCopy.exportTitle} description={adminCopy.exportIntro} />
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            className="h-11 px-4"
            disabled={exporting !== null}
            aria-busy={exporting === "assessment"}
            onClick={() => {
              void exportFile("assessment");
            }}
          >
            <Download aria-hidden="true" />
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
            <Download aria-hidden="true" />
            {exporting === "survey" ? adminCopy.exporting : adminCopy.exportSurvey}
          </Button>
        </div>
        {exportError ? (
          <div className="mt-4">
            <AdminAlert message={exportError} />
          </div>
        ) : null}
      </section>
      <AdminCharts overview={overview} />
    </div>
  );
}
