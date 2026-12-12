"use client";

import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { adminCopy } from "@/data/admin";
import { SectionHeading } from "@/components/layout/section-heading";
import { formatSusScore } from "@/lib/sus-score";
import type { AdminOverview, CompletionRate } from "@/types/admin";

/** SVG fills follow the theme chart and status tokens in globals.css. */
const SERIES = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;
const GRID_COLOR = "var(--border)";
const TICK_COLOR = "var(--neutral-700)";
const PRE_COLOR = "var(--lasu-blue)";
const POST_COLOR = "var(--lasu-gold-deep)";

const susFill: Record<string, string> = {
  "under-68": "var(--danger)",
  "68-to-80": "var(--lasu-gold-deep)",
  "over-80": "var(--success)",
};

const axisTick = { fill: TICK_COLOR, fontSize: 12 };

type AdminChartsProps = {
  overview: AdminOverview;
};

function ChartFrame({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden="true" className="h-64 w-full min-w-0 overflow-x-auto">
      <div className="h-full min-w-[16rem] sm:min-w-[22rem]">{children}</div>
    </div>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: readonly { value?: string | number; name?: string }[];
  label?: string | number;
}) {
  const point = payload?.[0];
  if (!active || point?.value == null) {
    return null;
  }

  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 shadow-md">
      {label != null && label !== "" ? <p className="text-sm font-medium text-foreground">{label}</p> : null}
      <p className="text-sm text-muted-foreground tabular-nums">
        {point.name ? `${point.name}: ` : null}
        {point.value}
      </p>
    </div>
  );
}

function RateList({ rates }: { rates: readonly CompletionRate[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {rates.map((rate) => (
        <li key={rate.id} className="text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <span>{rate.label}</span>
            <span className="shrink-0 tabular-nums">
              <span className="font-medium">{rate.percentage}%</span>
              <span className="text-muted-foreground">
                {" "}
                ({rate.completed} of {rate.total})
              </span>
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-neutral-200" aria-hidden="true">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.min(100, Math.max(0, rate.percentage))}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function CompletionChart({ rates }: { rates: readonly CompletionRate[] }) {
  const data = rates.map((rate, index) => ({
    label: rate.label,
    percentage: rate.percentage,
    fill: SERIES[index % SERIES.length],
  }));

  return (
    <ChartFrame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid stroke={GRID_COLOR} horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={axisTick}
            tickFormatter={(value: number) => `${value}%`}
          />
          <YAxis type="category" dataKey="label" width={108} tick={{ ...axisTick, fontSize: 11 }} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "color-mix(in srgb, var(--lasu-blue) 8%, transparent)" }} />
          <Bar
            dataKey="percentage"
            name="Completion"
            unit="%"
            maxBarSize={18}
            radius={[0, 8, 8, 0]}
            isAnimationActive={false}
          >
            {data.map((item) => (
              <Cell key={item.label} fill={item.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

function ScoreChart({ overview }: { overview: AdminOverview }) {
  const data = [
    overview.preAverage == null
      ? null
      : { label: "Pre-assessment", average: overview.preAverage, fill: PRE_COLOR },
    overview.postAverage == null
      ? null
      : { label: "Post-assessment", average: overview.postAverage, fill: POST_COLOR },
  ].filter((item): item is { label: string; average: number; fill: string } => item !== null);

  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">{adminCopy.notAvailable}</p>;
  }

  return (
    <ChartFrame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey="label" tick={axisTick} />
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={axisTick} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "color-mix(in srgb, var(--lasu-blue) 8%, transparent)" }} />
          <Bar dataKey="average" name="Average" unit="%" maxBarSize={48} radius={[8, 8, 0, 0]} isAnimationActive={false}>
            {data.map((item) => (
              <Cell key={item.label} fill={item.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

function SusChart({ overview }: { overview: AdminOverview }) {
  const data = overview.susBands.map((band) => ({
    label: band.label,
    count: band.count,
    fill: susFill[band.id] ?? "var(--lasu-blue)",
  }));

  return (
    <ChartFrame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey="label" tick={axisTick} />
          <YAxis allowDecimals={false} tick={axisTick} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "color-mix(in srgb, var(--lasu-blue) 8%, transparent)" }} />
          <Bar dataKey="count" name="Responses" maxBarSize={48} radius={[8, 8, 0, 0]} isAnimationActive={false}>
            {data.map((item) => (
              <Cell key={item.label} fill={item.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <h3 className="font-heading text-lg font-semibold tracking-tight">{title}</h3>
      {children}
    </article>
  );
}

export function AdminCharts({ overview }: AdminChartsProps) {
  const preText =
    overview.preAverage == null ? adminCopy.notAvailable : `${formatSusScore(overview.preAverage)}%`;
  const postText =
    overview.postAverage == null ? adminCopy.notAvailable : `${formatSusScore(overview.postAverage)}%`;
  const susText =
    overview.averageSusScore == null ? adminCopy.notAvailable : formatSusScore(overview.averageSusScore);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="completion-heading" className="flex flex-col gap-4">
        <SectionHeading
          id="completion-heading"
          title={adminCopy.completionTitle}
          description={adminCopy.completionIntro}
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title={adminCopy.milestonesTitle}>
            <CompletionChart rates={overview.milestones} />
            <RateList rates={overview.milestones} />
          </Panel>
          <Panel title={adminCopy.modulesTitle}>
            <CompletionChart rates={overview.moduleCompletion} />
            <RateList rates={overview.moduleCompletion} />
          </Panel>
        </div>
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section
          aria-labelledby="scores-heading"
          className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
        >
          <div>
            <h2 id="scores-heading" className="font-heading text-lg font-semibold tracking-tight">
              {adminCopy.scoresTitle}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{adminCopy.scoresIntro}</p>
          </div>
          <ScoreChart overview={overview} />
          <ul className="flex flex-col gap-2 text-sm">
            <li className="flex items-baseline justify-between gap-3">
              <span>Pre-assessment</span>
              <span className="font-medium tabular-nums">{preText}</span>
            </li>
            <li className="flex items-baseline justify-between gap-3">
              <span>Post-assessment</span>
              <span className="font-medium tabular-nums">{postText}</span>
            </li>
          </ul>
        </section>
        <section
          aria-labelledby="sus-heading"
          className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
        >
          <div>
            <h2 id="sus-heading" className="font-heading text-lg font-semibold tracking-tight">
              {adminCopy.susTitle}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{adminCopy.susIntro}</p>
          </div>
          <SusChart overview={overview} />
          <ul className="flex flex-col gap-2 text-sm">
            {overview.susBands.map((band) => (
              <li key={band.id} className="flex items-baseline justify-between gap-3">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full"
                    style={{ background: susFill[band.id] ?? "var(--lasu-blue)" }}
                  />
                  {band.label}
                </span>
                <span className="font-medium tabular-nums">{band.count}</span>
              </li>
            ))}
            <li className="flex items-baseline justify-between gap-3">
              <span>Average</span>
              <span className="font-medium tabular-nums">{susText}</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
