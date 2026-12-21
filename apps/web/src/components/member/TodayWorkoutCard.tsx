import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Dumbbell, Eye, Flame, Timer } from "lucide-react";
import { BRAND } from "@/lib/landing-data";

const SESSION_BREAKDOWN = [
  { name: "1. Tempo Goblet Squats", prescription: "4 × 12" },
  { name: "2. B-Stance RDLs", prescription: "3 × 10 / side" },
  { name: "3. Elevated Glute Bridge", prescription: "4 × 15" },
  { name: "4. Lateral Lunge Pulse", prescription: "3 × 12" },
] as const;

export function TodayWorkoutCard({
  experienceLabel,
}: {
  experienceLabel: string;
}) {
  return (
    <section className="relative overflow-hidden rounded-xl border border-sand/60 bg-light-sand/80 p-6 shadow-[0_4px_20px_rgba(48,37,34,0.04)] lg:p-8">
      {/* Subtle warm ambient accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-burgundy/10 blur-3xl"
      />

      <div className="relative z-10 flex flex-col">
        {/* Top Eyebrow & Experience Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-burgundy">
            TODAY&apos;S WORKOUT &middot; WEEK 1, DAY 1
          </span>
          <span className="rounded bg-cream px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-secondary">
            LEVEL: {experienceLabel}
          </span>
        </div>

        <h3 className="mt-3 font-serif text-[34px] font-medium leading-[1.1] text-burgundy sm:text-[40px]">
          Lower Body <span className="italic font-normal">Sculpt</span>
        </h3>

        {/* Metadata Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-sand/50 bg-cream px-3 py-1.5 text-[13px] font-medium text-ink">
            <Dumbbell className="h-3.5 w-3.5 text-burgundy" />6 exercises
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-sand/50 bg-cream px-3 py-1.5 text-[13px] font-medium tabular-nums text-ink">
            <Timer className="h-3.5 w-3.5 text-burgundy" />
            38 minutes
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-sand/50 bg-cream px-3 py-1.5 text-[13px] font-medium text-ink">
            <Flame className="h-3.5 w-3.5 text-olive" />
            Strength &amp; glutes
          </span>
        </div>

        {/* 2-Column Editorial Photo + Session Breakdown */}
        <div className="mt-6 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-12">
          <div className="relative min-h-[240px] overflow-hidden rounded-lg bg-cream sm:col-span-7">
            <Image
              src="/images/landing/dream-body-training.jpg"
              alt="Coach demonstrating controlled lower body strength workout"
              fill
              priority
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 60vw, 35vw"
              className="object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
            <div className="absolute bottom-3.5 left-4 right-4 text-cream">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-sand">
                GUIDED SESSION
              </p>
              <p className="mt-0.5 font-serif text-[20px] font-medium leading-tight">
                Led by {BRAND.creatorName}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-sand/50 bg-white p-4 sm:col-span-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Session Breakdown
              </p>
              <ul className="mt-3 divide-y divide-sand/40 text-[13px]">
                {SESSION_BREAKDOWN.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <span className="font-medium text-ink">{item.name}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-olive">
                      {item.prescription}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-3 border-t border-sand/40 pt-2.5 text-[12px] text-ink-secondary">
              Mat + dumbbells (choose your comfortable weight)
            </p>
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-5">
          <Link
            href="/app/training"
            className="group inline-flex h-[50px] items-center justify-center gap-2 rounded-md bg-burgundy px-7 text-[14.5px] font-medium text-cream transition-colors hover:bg-burgundy-hover"
          >
            Start Workout
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/app/training"
            className="inline-flex h-11 items-center justify-center gap-1.5 text-[14px] font-medium text-ink transition-colors hover:text-burgundy"
          >
            <Eye className="h-4 w-4 text-ink-secondary" />
            Preview Routine &amp; Warmup
          </Link>
        </div>
      </div>
    </section>
  );
}
