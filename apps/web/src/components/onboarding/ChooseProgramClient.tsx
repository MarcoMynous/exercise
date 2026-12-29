"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  Dumbbell,
  Loader2,
  Sparkles,
  TrendingUp,
  Utensils,
} from "lucide-react";
import { BRAND, formatNgn } from "@/lib/landing-data";

interface AvailableProgram {
  id: string;
  slug: string;
  title: string;
  category: "personal_coaching" | "dream_body";
  durationLabel: string;
  priceNgn: number;
  isFree: boolean;
  isTestUnlocked: boolean;
  description: string;
  coverImage: string;
}

interface ChooseProgramClientProps {
  firstName: string;
  experienceLevel: "beginner" | "intermediate" | "advanced";
  locationCountry: string;
  focusAreas: string[];
  programs: AvailableProgram[];
  enrolledProgramIds: string[];
  recipeCount: number;
}

export function ChooseProgramClient({
  firstName,
  experienceLevel,
  locationCountry,
  focusAreas,
  programs,
  enrolledProgramIds,
  recipeCount,
}: ChooseProgramClientProps) {
  const router = useRouter();
  const [enrollingSlug, setEnrollingSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enrolledSet = new Set(enrolledProgramIds);
  const coachingProgram = programs.find(
    (p) => p.category === "personal_coaching"
  );
  const dreamBodyPrograms = programs.filter(
    (p) => p.category === "dream_body"
  );

  async function handleSelectProgram(program: AvailableProgram) {
    setEnrollingSlug(program.slug);
    setError(null);
    try {
      const res = await fetch("/api/training/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programSlug: program.slug }),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setError(json.error || "Could not activate this program.");
        return;
      }

      if (program.category === "personal_coaching") {
        router.push("/app/coaching");
      } else {
        router.push("/app/training");
      }
      router.refresh();
    } catch {
      setError("Network error while activating program. Please try again.");
    } finally {
      setEnrollingSlug(null);
    }
  }

  return (
    <div className="min-h-dvh bg-pure-white text-deep-charcoal">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 border-b border-neutral-border bg-pure-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5 lg:px-10">
          <span className="font-serif text-[23px] font-semibold text-burgundy">
            {BRAND.name}.
          </span>
          <Link
            href="/app"
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[13.5px] font-semibold text-deep-charcoal transition-colors hover:bg-soft-mist"
          >
            Skip to dashboard
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-5 py-10 lg:px-10 lg:py-14">
        {/* Assessment Summary Header */}
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-pale-sage px-3.5 py-1 text-[11.5px] font-semibold uppercase tracking-[1.4px] text-dark-forest">
            <Check className="h-3.5 w-3.5" />
            Assessment complete
          </p>
          <h1 className="mt-4 font-serif text-[36px] font-medium leading-[1.08] text-deep-charcoal sm:text-[46px]">
            Choose your path,{" "}
            <span className="italic font-normal text-burgundy">
              {firstName}.
            </span>
          </h1>
          <p className="mt-3 text-[15.5px] leading-relaxed text-muted-sage">
            Your profile is calibrated for{" "}
            <strong className="text-deep-charcoal capitalize">
              {experienceLevel}
            </strong>{" "}
            weight-loss training
            {focusAreas.length > 0
              ? ` (${focusAreas.slice(0, 3).join(", ")})`
              : ""}{" "}
            and meals tailored for{" "}
            <strong className="text-deep-charcoal">{locationCountry}</strong>.
            Pick an offering below or skip straight into your dashboard.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-danger/25 bg-danger/5 px-4 py-3 text-[13.5px] font-medium text-danger"
          >
            {error}
          </p>
        )}

        {/* 1. PERSONAL COACHING HERO CARD */}
        {coachingProgram && (
          <section className="mt-9 overflow-hidden rounded-[22px] border border-soft-sage bg-pale-sage">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-burgundy px-3 py-1 text-[11px] font-semibold uppercase tracking-[1.3px] text-pure-white">
                      Recommended · Personal Coaching
                    </span>
                    <span className="rounded-full bg-pure-white/80 px-3 py-1 text-[12px] font-semibold text-dark-forest">
                      {coachingProgram.durationLabel} ·{" "}
                      {formatNgn(coachingProgram.priceNgn)}
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-[30px] font-medium leading-tight text-deep-charcoal sm:text-[36px]">
                    {coachingProgram.title}
                  </h2>
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted-sage">
                    {coachingProgram.description}
                  </p>

                  {/* 4 Pillars Preview */}
                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex items-start gap-3 rounded-xl bg-pure-white/85 p-3.5">
                      <Dumbbell className="mt-0.5 h-4.5 w-4.5 shrink-0 text-burgundy" />
                      <div>
                        <p className="text-[13.5px] font-semibold text-deep-charcoal">
                          Coach&apos;s Workout Guide
                        </p>
                        <p className="text-[12px] text-muted-sage">
                          Pre-matched to your{" "}
                          <span className="capitalize">{experienceLevel}</span>{" "}
                          level (Weeks 1–4)
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 rounded-xl bg-pure-white/85 p-3.5">
                      <Utensils className="mt-0.5 h-4.5 w-4.5 shrink-0 text-burgundy" />
                      <div>
                        <p className="text-[13.5px] font-semibold text-deep-charcoal">
                          AI Meal Guide + Grocery List
                        </p>
                        <p className="text-[12px] text-muted-sage">
                          Exact portions tailored to {locationCountry} &amp;
                          your allergies
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 rounded-xl bg-pure-white/85 p-3.5">
                      <TrendingUp className="mt-0.5 h-4.5 w-4.5 shrink-0 text-burgundy" />
                      <div>
                        <p className="text-[13.5px] font-semibold text-deep-charcoal">
                          Automatic Progress Tracking
                        </p>
                        <p className="text-[12px] text-muted-sage">
                          Updates automatically as you mark exercises Done
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 rounded-xl bg-pure-white/85 p-3.5">
                      <CalendarCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-burgundy" />
                      <div>
                        <p className="text-[13.5px] font-semibold text-deep-charcoal">
                          Weekly Check-ins
                        </p>
                        <p className="text-[12px] text-muted-sage">
                          Direct accountability &amp; coach adjustments every
                          week
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={enrollingSlug !== null}
                    onClick={() => handleSelectProgram(coachingProgram)}
                    className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-burgundy px-6 text-[14.5px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover disabled:opacity-60"
                  >
                    {enrollingSlug === coachingProgram.slug ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Opening Coaching...
                      </>
                    ) : enrolledSet.has(coachingProgram.id) ? (
                      <>
                        Open Personal Coaching
                        <ArrowRight className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Start Personal Coaching
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                  {coachingProgram.isTestUnlocked && (
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-dark-forest">
                      <Sparkles className="h-3.5 w-3.5" />
                      Unlocked for preview testing
                    </span>
                  )}
                </div>
              </div>

              <div className="relative min-h-[240px] lg:col-span-5">
                <Image
                  src={coachingProgram.coverImage}
                  alt={coachingProgram.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
              </div>
            </div>
          </section>
        )}

        {/* 2. DREAM BODY PROGRAMS */}
        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-[1.6px] text-dark-forest">
                STRUCTURED PROGRAMS
              </p>
              <h2 className="mt-1 font-serif text-[28px] font-medium text-deep-charcoal sm:text-[32px]">
                Dream Body Programs
              </h2>
            </div>
            <p className="text-[13.5px] text-muted-sage">
              Self-paced programs with progressive weekly unlocking.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {dreamBodyPrograms.map((program) => {
              const isEnrolled = enrolledSet.has(program.id);
              return (
                <div
                  key={program.id}
                  className="flex flex-col overflow-hidden rounded-[18px] border border-neutral-border bg-pure-white transition-colors hover:border-soft-sage"
                >
                  <div className="relative aspect-[16/10] bg-soft-mist">
                    <Image
                      src={program.coverImage}
                      alt={program.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-pure-white/95 px-3 py-1 text-[11.5px] font-semibold text-deep-charcoal">
                      {program.durationLabel}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif text-[22px] font-medium text-deep-charcoal">
                          {program.title}
                        </h3>
                      </div>
                      <p className="mt-1 text-[13.5px] font-semibold text-burgundy">
                        {program.isFree
                          ? "Free"
                          : formatNgn(program.priceNgn)}
                      </p>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-muted-sage">
                        {program.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={enrollingSlug !== null}
                      onClick={() => handleSelectProgram(program)}
                      className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-burgundy bg-pure-white text-[13.5px] font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-pure-white disabled:opacity-60"
                    >
                      {enrollingSlug === program.slug ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Activating...
                        </>
                      ) : isEnrolled ? (
                        "Open program"
                      ) : program.isFree ? (
                        "Start free program"
                      ) : (
                        "Select program"
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. THE COOKBOOK (SEPARATE OFFERING) */}
        <section className="mt-10 rounded-[18px] border border-neutral-border bg-soft-mist/70 p-6 sm:p-7">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pure-white text-burgundy">
                <BookOpen className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-dark-forest">
                  SEPARATE ADD-ON · {recipeCount}+ RECIPES
                </p>
                <h3 className="mt-0.5 font-serif text-[25px] font-medium text-deep-charcoal">
                  The Dream Body Cookbook
                </h3>
                <p className="mt-1 max-w-xl text-[13.5px] text-muted-sage">
                  Step-by-step nourishing recipes, prep notes, and Cooking Mode.
                  Purchased separately from Personal Coaching — browse free
                  sample recipes anytime.
                </p>
              </div>
            </div>
            <Link
              href="/app/cookbook"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[10px] border border-neutral-border bg-pure-white px-5 text-[13.5px] font-semibold text-deep-charcoal transition-colors hover:border-burgundy hover:text-burgundy"
            >
              Browse Cookbook
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Optional Skip Footer */}
        <div className="mt-10 flex justify-center">
          <Link
            href="/app"
            className="text-[14px] font-semibold text-muted-sage underline-offset-4 transition-colors hover:text-burgundy hover:underline"
          >
            I&apos;ll choose later — take me to my dashboard →
          </Link>
        </div>
      </main>
    </div>
  );
}
