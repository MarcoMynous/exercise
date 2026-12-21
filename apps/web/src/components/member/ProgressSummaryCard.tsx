import Link from "next/link";
import { Calendar, TrendingUp } from "lucide-react";

interface ProgressSummaryCardProps {
  startingWeightKg: string | null;
  trainingFrequency: string | null;
  trainingLocation: string | null;
}

export function ProgressSummaryCard({
  startingWeightKg,
  trainingFrequency,
  trainingLocation,
}: ProgressSummaryCardProps) {
  const formattedFrequency = trainingFrequency
    ? trainingFrequency.replace("_", " ")
    : "Flexible";

  return (
    <section className="rounded-xl border border-sand/60 bg-light-sand/75 p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
            METRICS &middot; WEEK 0 BASELINE
          </p>
          <h4 className="mt-1 font-serif text-[24px] font-medium leading-tight text-ink">
            Your Progress
          </h4>
        </div>
        <Link
          href="/app/progress"
          className="text-[13px] font-semibold text-burgundy hover:underline"
        >
          View Details &rarr;
        </Link>
      </div>

      {/* Baseline Weight Display */}
      <div className="mt-5 flex items-baseline gap-2 border-b border-sand/60 pb-4">
        {startingWeightKg ? (
          <>
            <span className="font-serif text-[44px] font-semibold leading-none tabular-nums text-ink">
              {Number(startingWeightKg).toFixed(1)}
            </span>
            <span className="text-[15px] font-medium text-ink-secondary">
              kg
            </span>
            <span className="ml-auto inline-flex items-center gap-1 rounded bg-olive-soft px-2.5 py-1 text-[12px] font-semibold text-olive">
              <TrendingUp className="h-3.5 w-3.5" />
              Baseline Set
            </span>
          </>
        ) : (
          <div className="flex w-full items-center justify-between">
            <span className="text-[14px] text-ink-secondary">
              No starting weight logged yet
            </span>
            <Link
              href="/app/progress"
              className="text-[13px] font-semibold text-burgundy hover:underline"
            >
              Add baseline
            </Link>
          </div>
        )}
      </div>

      {/* Minimalist Burgundy SVG Trend Curve */}
      <div className="mt-4 rounded-lg border border-sand/50 bg-white p-4">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
          <span>Week 0</span>
          <span>Check-Ins</span>
          <span className="text-burgundy">Current</span>
        </div>
        <div className="mt-2 h-24 w-full">
          <svg
            className="h-full w-full overflow-visible"
            preserveAspectRatio="none"
            viewBox="0 0 320 80"
          >
            <defs>
              <linearGradient id="burgundyCurve" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#722F43" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#FFF8F0" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d="M 0 28 Q 90 32, 170 46 T 320 56 L 320 80 L 0 80 Z"
              fill="url(#burgundyCurve)"
            />
            <path
              d="M 0 28 Q 90 32, 170 46 T 320 56"
              fill="none"
              stroke="#722F43"
              strokeLinecap="round"
              strokeWidth="2.2"
            />
            <circle
              cx="0"
              cy="28"
              r="4"
              fill="#FFF8F0"
              stroke="#722F43"
              strokeWidth="2"
            />
            <circle cx="320" cy="56" r="4.5" fill="#722F43" />
          </svg>
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-sand/40 pt-2.5 text-[12px]">
          <span className="inline-flex items-center gap-1.5 text-olive">
            <Calendar className="h-3.5 w-3.5" />
            Weekly check-in every Sunday
          </span>
          <Link
            href="/app/progress"
            className="font-semibold text-burgundy hover:underline"
          >
            Log Update
          </Link>
        </div>
      </div>

      {/* Micro Rhythm Strip (Driven by Real Onboarding Preferences) */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-sand/50 bg-white p-3">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            RHYTHM
          </span>
          <span className="mt-1 block text-[14px] font-semibold capitalize text-ink">
            {formattedFrequency}
          </span>
          <span className="block text-[11px] text-olive">per week</span>
        </div>
        <div className="rounded-lg border border-sand/50 bg-white p-3">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            SPACE
          </span>
          <span className="mt-1 block text-[14px] font-semibold capitalize text-ink">
            {trainingLocation || "Flexible"}
          </span>
          <span className="block text-[11px] text-ink-secondary">preference</span>
        </div>
        <div className="rounded-lg border border-sand/50 bg-white p-3">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            CHECK-IN
          </span>
          <span className="mt-1 block text-[14px] font-semibold text-burgundy">
            Week 1
          </span>
          <span className="block text-[11px] text-ink-secondary">upcoming</span>
        </div>
      </div>
    </section>
  );
}
