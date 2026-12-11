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
import { formatSusScore } from "@/lib/sus-score";
import type { AdminOverview, CompletionRate } from "@/types/admin";

/** Matches --lasu-blue, --lasu-gold-deep, and the neutral borders in globals.css. */
const BAR_COLOR = "#0b3a6e";
const POST_COLOR = "#8a6a2f";
const GRID_COLOR = "#d5dbe3";
const TICK_COLOR = "#3e4c5c";

const axisTick = { fill: TICK_COLOR, fontSize: 12 };

type AdminChartsProps = {
  overview: AdminOverview;
};

function ChartFrame({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden="true" className="h-64 w-full min-w-0 overflow-hidden">
      {children}
    </div>
  );
}

function RateList({ rates }: { rates: readonly CompletionRate[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {rates.map((rate) => (
        <li key={rate.id} className="flex items-baseline justify-between gap-3 text-sm">
          <span>{rate.label}</span>
          <span className="shrink-0 tabular-nums">
            <span className="font-medium">{rate.percentage}%</span>
            <span className="text-muted-foreground">
              {" "}
              ({rate.completed} of {rate.total})
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function CompletionChart({ rates }: { rates: readonly CompletionRate[] }) {
  const data = rates.map((rate) => ({ label: rate.label, percentage: rate.percentage }));

  return (
    <ChartFrame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
          <CartesianGrid stroke={GRID_COLOR} horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={axisTick}
            tickFormatter={(value: number) => `${value}%`}
          />
          <YAxis type="category" dataKey="label" width={120} tick={axisTick} />
          <Tooltip />
          <Bar
            dataKey="percentage"
            name="Completion"
            unit="%"
            fill={BAR_COLOR}
            maxBarSize={22}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

function ScoreChart({ overview }: { overview: AdminOverview }) {
  const data = [
    overview.preAverage == null
      ? null
      : { label: "Pre-assessment", average: overview.preAverage, fill: BAR_COLOR },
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
          <Tooltip />
          <Bar dataKey="average" name="Average" unit="%" maxBarSize={48} isAnimationActive={false}>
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
  const data = overview.susBands.map((band) => ({ label: band.label, count: band.count }));

  return (
    <ChartFrame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey="label" tick={axisTick} />
          <YAxis allowDecimals={false} tick={axisTick} />
          <Tooltip />
          <Bar
            dataKey="count"
            name="Responses"
            fill={BAR_COLOR}
            maxBarSize={48}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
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
        <div>
          <h2 id="completion-heading" className="text-xl font-semibold tracking-tight">
            {adminCopy.completionTitle}
          </h2>
          <p className="mt-2 text-base leading-7 text-muted-foreground">{adminCopy.completionIntro}</p>
        </div>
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
        <section aria-labelledby="scores-heading" className="flex h-full flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
          <div>
            <h2 id="scores-heading" className="text-lg font-semibold tracking-tight">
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
        <section aria-labelledby="sus-heading" className="flex h-full flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
          <div>
            <h2 id="sus-heading" className="text-lg font-semibold tracking-tight">
              {adminCopy.susTitle}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{adminCopy.susIntro}</p>
          </div>
          <SusChart overview={overview} />
          <ul className="flex flex-col gap-2 text-sm">
            {overview.susBands.map((band) => (
              <li key={band.id} className="flex items-baseline justify-between gap-3">
                <span>{band.label}</span>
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
