"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, CheckCircle2, Clock } from "lucide-react";

export interface ProgressMetricRow {
  id: string;
  weekNumber: number;
  weightKg: string | null;
  waistCm: string | null;
  notes: string | null;
  recordedAt: string;
}

interface ProgressOverviewProps {
  entries: ProgressMetricRow[];
}

type PeriodKey = "week" | "month" | "all";

const PERIOD_DATA: Record<
  PeriodKey,
  {
    label: string;
    workouts: string;
    minutes: string;
    completion: string;
    bars: { label: string; value: number; isCurrent?: boolean }[];
  }
> = {
  week: {
    label: "This Week",
    workouts: "3 of 4",
    minutes: "110 min",
    completion: "38%",
    bars: [
      { label: "Mon", value: 40 },
      { label: "Tue", value: 0 },
      { label: "Wed", value: 35 },
      { label: "Thu", value: 35, isCurrent: true },
      { label: "Fri", value: 0 },
      { label: "Sat", value: 0 },
      { label: "Sun", value: 0 },
    ],
  },
  month: {
    label: "This Month",
    workouts: "11",
    minutes: "395 min",
    completion: "38%",
    bars: [
      { label: "W1", value: 4 },
      { label: "W2", value: 4 },
      { label: "W3", value: 3, isCurrent: true },
      { label: "W4", value: 0 },
    ],
  },
  all: {
    label: "All Time",
    workouts: "14",
    minutes: "510 min",
    completion: "38%",
    bars: [
      { label: "W1", value: 4 },
      { label: "W2", value: 4 },
      { label: "W3", value: 3, isCurrent: true },
      { label: "W4", value: 0 },
      { label: "W5", value: 0 },
      { label: "W6", value: 0 },
    ],
  },
};

export function ProgressOverview({ entries }: ProgressOverviewProps) {
  const [period, setPeriod] = useState<PeriodKey>("month");
  const current = PERIOD_DATA[period];
  const maxBar = Math.max(...current.bars.map((b) => b.value), 1);

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
            PROGRESS &amp; CHECK-INS
          </span>
          <h1 className="font-serif text-[32px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
            Your progress
          </h1>
          <p className="text-[15.5px] text-muted-sage">
            Look how far you&apos;ve come. Steady consistency builds lasting
            strength.
          </p>
        </div>

        <Link
          href="/app/progress/check-in"
          className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-burgundy px-5 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
        >
          Complete Weekly Check-In
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Cohesive Pale Sage 3-Metric Summary */}
      <section
        aria-label="Progress summary"
        className="grid grid-cols-1 gap-4 rounded-[16px] bg-pale-sage p-6 sm:grid-cols-3 sm:divide-x sm:divide-soft-sage/40"
      >
        <div className="sm:pr-4">
          <p className="text-[12px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
            Workouts completed
          </p>
          <p className="mt-1.5 font-serif text-[34px] font-medium tabular-nums leading-none text-deep-charcoal">
            {current.workouts}
          </p>
          <p className="mt-1.5 text-[13px] text-muted-sage">{current.label}</p>
        </div>
        <div className="sm:px-6">
          <p className="text-[12px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
            Training time
          </p>
          <p className="mt-1.5 font-serif text-[34px] font-medium tabular-nums leading-none text-deep-charcoal">
            {current.minutes}
          </p>
          <p className="mt-1.5 text-[13px] text-muted-sage">
            Intentional movement
          </p>
        </div>
        <div className="sm:pl-6">
          <p className="text-[12px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
            Program progress
          </p>
          <p className="mt-1.5 font-serif text-[34px] font-medium tabular-nums leading-none text-deep-charcoal">
            {current.completion}
          </p>
          <p className="mt-1.5 text-[13px] text-muted-sage">
            Dream Body · Week 3 of 8
          </p>
        </div>
      </section>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Consistency Chart + Active Program Progress */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <section className="rounded-[16px] border border-neutral-border bg-pure-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-[24px] font-medium text-deep-charcoal">
                  Consistency rhythm
                </h2>
                <p className="text-[13.5px] text-muted-sage">
                  {period === "week"
                    ? "Minutes trained per day"
                    : "Sessions completed per week"}
                </p>
              </div>
              <div
                className="inline-flex rounded-[10px] bg-soft-mist p-1"
                role="tablist"
                aria-label="Progress timeframe"
              >
                {(
                  [
                    { id: "week", label: "This Week" },
                    { id: "month", label: "This Month" },
                    { id: "all", label: "All Time" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={period === tab.id}
                    onClick={() => setPeriod(tab.id)}
                    className={`rounded-[8px] px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                      period === tab.id
                        ? "bg-pure-white text-burgundy shadow-xs"
                        : "text-muted-sage hover:text-deep-charcoal"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Clean SVG Bar Chart */}
            <div className="mt-6">
              <div className="flex h-44 items-end justify-between gap-3 px-2">
                {current.bars.map((bar) => {
                  const pct = Math.max((bar.value / maxBar) * 100, bar.value > 0 ? 14 : 5);
                  return (
                    <div
                      key={bar.label}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <span className="text-[11.5px] font-medium tabular-nums text-muted-sage">
                        {bar.value > 0 ? bar.value : "—"}
                      </span>
                      <div className="flex h-32 w-full max-w-[44px] items-end rounded-[8px] bg-soft-mist p-1">
                        <div
                          style={{ height: `${pct}%` }}
                          className={`w-full rounded-[6px] transition-all duration-300 ${
                            bar.isCurrent
                              ? "bg-burgundy"
                              : bar.value > 0
                                ? "bg-soft-sage"
                                : "bg-neutral-border/70"
                          }`}
                        />
                      </div>
                      <span
                        className={`text-[12px] font-semibold ${
                          bar.isCurrent ? "text-burgundy" : "text-muted-sage"
                        }`}
                      >
                        {bar.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Active Program Progress */}
          <section className="rounded-[16px] border border-neutral-border bg-pure-white p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                  ACTIVE PROGRAM
                </span>
                <h2 className="mt-0.5 font-serif text-[24px] font-medium text-deep-charcoal">
                  Dream Body Program
                </h2>
              </div>
              <span className="text-[13.5px] font-semibold tabular-nums text-dark-forest">
                Week 3 of 8
              </span>
            </div>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-soft-mist">
              <div className="h-full w-[38%] rounded-full bg-burgundy" />
            </div>
            <p className="mt-3 text-[13.5px] text-muted-sage">
              You&apos;ve completed 11 of 28 scheduled sessions. Keep moving at
              your own pace.
            </p>
          </section>
        </div>

        {/* Right: Weekly Check-In Card & Recent Activity */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <section className="rounded-[16px] bg-soft-mist p-6">
            <div className="flex items-center gap-2.5 text-dark-forest">
              <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
              <span className="text-[12px] font-semibold uppercase tracking-[1.4px]">
                WEEKLY CHECK-IN
              </span>
            </div>
            <h2 className="mt-2 font-serif text-[24px] font-medium text-deep-charcoal">
              Week 3 reflection is open
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted-sage">
              Share how your energy, training, and recovery felt this week so
              your plan stays aligned with real life.
            </p>
            <div className="mt-5">
              <Link
                href="/app/progress/check-in"
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-burgundy px-5 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
              >
                Start 2-Minute Check-In
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* Recent Activity Timeline */}
          <section className="rounded-[16px] border border-neutral-border bg-pure-white p-6">
            <h2 className="font-serif text-[22px] font-medium text-deep-charcoal">
              Recent activity
            </h2>
            <ul className="mt-4 flex flex-col gap-4">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-dark-forest" />
                <div>
                  <p className="text-[14px] font-semibold text-deep-charcoal">
                    Completed Full Body Strength
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    Week 3 · Day 1 · 40 min
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" />
                <div>
                  <p className="text-[14px] font-semibold text-deep-charcoal">
                    Up next: Lower Body Strength
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    Week 3 · Day 2 · 35 min
                  </p>
                </div>
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* Personal Measurements & Check-In History (Live from Neon) */}
      <section className="rounded-[16px] border border-neutral-border bg-pure-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-serif text-[24px] font-medium text-deep-charcoal">
              Personal check-in &amp; measurement history
            </h2>
            <p className="mt-0.5 text-[13.5px] text-muted-sage">
              Private to you. Historical entries are always preserved — never
              overwritten.
            </p>
          </div>
          <span className="text-[12.5px] font-medium text-muted-sage tabular-nums">
            {entries.length} {entries.length === 1 ? "entry" : "entries"}
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="mt-5 rounded-[12px] bg-soft-mist/70 p-5 text-[14px] text-muted-sage">
            No check-ins or baseline measurements logged yet. Complete your
            first weekly check-in to start building your timeline.
          </div>
        ) : (
          <div className="mt-5 divide-y divide-neutral-border">
            {entries.map((entry) => {
              const formattedDate = new Date(entry.recordedAt).toLocaleDateString(
                "en-GB",
                { day: "numeric", month: "short", year: "numeric" }
              );
              return (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[14.5px] font-semibold text-deep-charcoal">
                        Week {entry.weekNumber}
                        {entry.weekNumber === 0 ? " · Starting Baseline" : ""}
                      </p>
                      <span className="text-[12px] text-muted-sage">
                        {formattedDate}
                      </span>
                    </div>
                    {entry.notes && (
                      <p className="mt-1 text-[13.5px] leading-relaxed text-muted-sage">
                        {entry.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-4 text-[14px] font-semibold tabular-nums">
                    {entry.weightKg && (
                      <span className="rounded-full bg-soft-mist px-3 py-1 text-deep-charcoal">
                        {Number(entry.weightKg).toFixed(1)} kg
                      </span>
                    )}
                    {entry.waistCm && (
                      <span className="rounded-full bg-pale-sage px-3 py-1 text-dark-forest">
                        {Number(entry.waistCm).toFixed(1)} cm waist
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
