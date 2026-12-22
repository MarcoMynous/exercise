"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Moon, Play } from "lucide-react";
import { BRAND, formatNgn } from "@/lib/landing-data";
import {
  EXPLORE_COACHING_TIERS,
  EXPLORE_COHORTS,
  WORKOUT_SCHEDULE,
} from "@/lib/member-data";

const WEEKS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export function TrainingHub() {
  const [activeTab, setActiveTab] = useState<"my_training" | "explore">(
    "my_training"
  );
  const [selectedWeek, setSelectedWeek] = useState<number>(3);
  const [paystackNotice, setPaystackNotice] = useState<string | null>(null);

  const nextWorkout =
    WORKOUT_SCHEDULE.find((w) => w.status === "up_next") ?? WORKOUT_SCHEDULE[0];

  return (
    <div className="flex flex-col gap-8">
      {/* Minimal Page Header */}
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-[34px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
          Training
        </h1>
        <p className="text-[15.5px] text-muted-sage">
          Stronger with every session.
        </p>

        {/* Understated Tabs */}
        <div
          role="tablist"
          aria-label="Training views"
          className="mt-5 flex items-center gap-6 border-b border-neutral-border"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "my_training"}
            onClick={() => setActiveTab("my_training")}
            className={`relative cursor-pointer pb-3 text-[14px] font-semibold transition-colors ${
              activeTab === "my_training"
                ? "text-burgundy"
                : "text-muted-sage hover:text-deep-charcoal"
            }`}
          >
            My Training
            {activeTab === "my_training" && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-burgundy" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "explore"}
            onClick={() => setActiveTab("explore")}
            className={`relative cursor-pointer pb-3 text-[14px] font-semibold transition-colors ${
              activeTab === "explore"
                ? "text-burgundy"
                : "text-muted-sage hover:text-deep-charcoal"
            }`}
          >
            Explore Programs
            {activeTab === "explore" && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-burgundy" />
            )}
          </button>
        </div>
      </div>

      {/* TAB 1: MY TRAINING */}
      {activeTab === "my_training" && (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Main Column (8 cols) */}
          <div className="flex flex-col gap-8 lg:col-span-8">
            {/* Compact Active Program Banner (Pale Sage) */}
            <section className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl bg-pale-sage sm:grid-cols-12">
              <div className="flex flex-col justify-between gap-5 p-6 sm:col-span-7 sm:p-7">
                <div>
                  <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                    YOUR ACTIVE PROGRAM
                  </span>
                  <h2 className="mt-1.5 font-serif text-[28px] font-medium leading-tight text-deep-charcoal">
                    Dream Body Program
                  </h2>
                  <p className="mt-1 text-[13.5px] tabular-nums text-muted-sage">
                    Week 3 of 8 &middot; 38% completed
                  </p>
                  <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-pure-white/80">
                    <div className="h-full w-[38%] rounded-full bg-burgundy" />
                  </div>
                </div>

                <div>
                  <Link
                    href={`/app/training/workouts/${nextWorkout.id}/play`}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-burgundy px-6 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
                  >
                    Continue training
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="relative min-h-[190px] bg-soft-mist sm:col-span-5">
                <Image
                  src="/images/landing/hero-creator.jpg"
                  alt="Dream Body training program"
                  fill
                  priority
                  sizes="(max-width: 640px) 100vw, 320px"
                  className="object-cover object-top"
                />
              </div>
            </section>

            {/* Your Schedule + Horizontal Week Selector */}
            <section className="flex flex-col gap-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-serif text-[26px] font-medium text-deep-charcoal">
                  Your schedule
                </h2>
                <span className="text-[13px] font-medium text-muted-sage">
                  Week {selectedWeek}
                </span>
              </div>

              {/* Scrollable Week Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {WEEKS.map((w) => {
                  const isSelected = w === selectedWeek;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setSelectedWeek(w)}
                      className={`h-10 min-w-[48px] shrink-0 cursor-pointer rounded-lg px-3.5 text-[13px] font-semibold tabular-nums transition-colors ${
                        isSelected
                          ? "bg-burgundy text-pure-white"
                          : "border border-neutral-border bg-pure-white text-muted-sage hover:bg-soft-mist hover:text-deep-charcoal"
                      }`}
                    >
                      W{w}
                    </button>
                  );
                })}
              </div>

              {/* Clean Horizontal Workout Rows */}
              <div className="flex flex-col divide-y divide-neutral-border rounded-2xl border border-neutral-border bg-pure-white">
                {WORKOUT_SCHEDULE.map((workout) => {
                  const isRest = workout.status === "rest";
                  const isDone = workout.status === "completed";
                  const isNext = workout.status === "up_next";

                  if (isRest) {
                    return (
                      <div
                        key={workout.id}
                        className="flex items-center justify-between gap-4 px-5 py-4"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-dashed border-soft-sage bg-soft-mist text-muted-sage">
                            <Moon className="h-5 w-5" strokeWidth={1.6} />
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-muted-sage">
                              DAY 0{workout.dayNumber}
                            </p>
                            <p className="font-serif text-[20px] font-semibold text-deep-charcoal">
                              {workout.title}
                            </p>
                            <p className="text-[13px] text-muted-sage">
                              Take time for yourself.
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={workout.id}
                      className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5"
                    >
                      <Link
                        href={`/app/training/workouts/${workout.id}`}
                        className="group flex min-w-0 items-center gap-4"
                      >
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-soft-mist">
                          <Image
                            src={workout.image}
                            alt={workout.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-muted-sage tabular-nums">
                            DAY 0{workout.dayNumber} &middot;{" "}
                            {workout.durationMinutes} MIN &middot;{" "}
                            {workout.exercises.length} EXERCISES
                          </p>
                          <h3 className="mt-0.5 truncate font-serif text-[21px] font-semibold text-deep-charcoal transition-colors group-hover:text-burgundy">
                            {workout.title}
                          </h3>
                          <div className="mt-1 flex items-center gap-2">
                            {isDone && (
                              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-dark-forest">
                                <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                                Completed
                              </span>
                            )}
                            {isNext && (
                              <span className="rounded-full bg-burgundy-tint px-2.5 py-0.5 text-[11.5px] font-semibold text-burgundy">
                                Up next
                              </span>
                            )}
                            {workout.status === "upcoming" && (
                              <span className="text-[12px] text-muted-sage">
                                Upcoming
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>

                      <div className="flex items-center gap-2 sm:shrink-0">
                        <Link
                          href={`/app/training/workouts/${workout.id}`}
                          className="inline-flex h-10 items-center justify-center rounded-xl border border-neutral-border px-4 text-[13px] font-semibold text-deep-charcoal transition-colors hover:bg-soft-mist"
                        >
                          Overview
                        </Link>
                        <Link
                          href={`/app/training/workouts/${workout.id}/play`}
                          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-[13px] font-semibold transition-colors ${
                            isNext
                              ? "bg-burgundy text-pure-white hover:bg-burgundy-hover"
                              : "bg-soft-mist text-deep-charcoal hover:bg-pale-sage"
                          }`}
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          {isDone ? "Replay" : "Start"}
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Compact Sidebar Column (4 cols) */}
          <aside className="flex flex-col gap-5 lg:col-span-4">
            <div className="rounded-2xl border border-neutral-border bg-pure-white p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-muted-sage">
                THIS WEEK
              </p>
              <p className="mt-2 text-[26px] font-semibold tabular-nums text-deep-charcoal">
                1 of 4{" "}
                <span className="text-[14px] font-normal text-muted-sage">
                  sessions done
                </span>
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-sage">
                Up next: <strong className="text-deep-charcoal">{nextWorkout.title}</strong> ({nextWorkout.durationMinutes} min).
              </p>
            </div>

            <div className="rounded-2xl bg-soft-mist p-5">
              <div className="flex items-center gap-3">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-neutral-border">
                  <Image
                    src="/images/landing/hero-creator.jpg"
                    alt={BRAND.creatorName}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-deep-charcoal">
                    {BRAND.creatorName}
                  </p>
                  <p className="text-[12px] text-muted-sage">
                    Form &amp; Pacing Tip
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-deep-charcoal">
                Focus on slow, controlled lowering phases this week. Quality
                repetitions build more strength than rushing through sets.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 2: EXPLORE PROGRAMS (Personal Coaching + Dream Body Cohorts) */}
      {activeTab === "explore" && (
        <div className="flex flex-col gap-10">
          {paystackNotice && (
            <div className="flex items-center justify-between gap-4 rounded-xl bg-pale-sage px-5 py-3.5 text-[13.5px] text-deep-charcoal">
              <span>{paystackNotice}</span>
              <button
                type="button"
                onClick={() => setPaystackNotice(null)}
                className="cursor-pointer font-semibold text-burgundy"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Dream Body Cohorts */}
          <section className="flex flex-col gap-4">
            <div>
              <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                STRUCTURED COHORTS
              </span>
              <h2 className="mt-1 font-serif text-[28px] font-medium text-deep-charcoal">
                Dream Body Programs
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {EXPLORE_COHORTS.map((cohort) => {
                const isPurchased = cohort.status === "purchased";
                const isUpcoming = cohort.status === "upcoming";
                return (
                  <div
                    key={cohort.id}
                    className="flex flex-col justify-between rounded-2xl border border-neutral-border bg-pure-white p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-semibold text-muted-sage">
                          {cohort.duration}
                        </span>
                        {isPurchased ? (
                          <span className="rounded-full bg-pale-sage px-2.5 py-0.5 text-[11px] font-semibold text-dark-forest">
                            Purchased
                          </span>
                        ) : isUpcoming ? (
                          <span className="rounded-full bg-soft-mist px-2.5 py-0.5 text-[11px] font-semibold text-muted-sage">
                            Upcoming
                          </span>
                        ) : (
                          <span className="rounded-full bg-burgundy-tint px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-burgundy">
                            {cohort.slotsRemaining} of {cohort.maxSlots} slots left
                          </span>
                        )}
                      </div>
                      <h3 className="mt-3 font-serif text-[24px] font-semibold text-deep-charcoal">
                        {cohort.name}
                      </h3>
                      <p className="mt-1 text-[13px] text-muted-sage">
                        {cohort.startDate}
                      </p>
                      <p className="mt-4 text-[20px] font-semibold tabular-nums text-deep-charcoal">
                        {formatNgn(cohort.priceNgn)}
                      </p>
                    </div>

                    <div className="mt-6">
                      {isPurchased ? (
                        <button
                          type="button"
                          onClick={() => setActiveTab("my_training")}
                          className="h-11 w-full cursor-pointer rounded-xl bg-pale-sage text-[13.5px] font-semibold text-dark-forest"
                        >
                          Open Program
                        </button>
                      ) : isUpcoming ? (
                        <button
                          type="button"
                          disabled
                          className="h-11 w-full cursor-not-allowed rounded-xl bg-soft-mist text-[13.5px] font-semibold text-muted-sage"
                        >
                          Opening Soon
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setPaystackNotice(
                              `Paystack checkout for ${cohort.name} (${formatNgn(cohort.priceNgn)}) will launch once Paystack API keys are connected.`
                            )
                          }
                          className="h-11 w-full cursor-pointer rounded-xl bg-burgundy text-[13.5px] font-semibold text-pure-white hover:bg-burgundy-hover"
                        >
                          Enroll via Paystack
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Personal Coaching Tiers */}
          <section className="flex flex-col gap-4">
            <div>
              <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-dark-forest">
                1-ON-1 GUIDANCE
              </span>
              <h2 className="mt-1 font-serif text-[28px] font-medium text-deep-charcoal">
                Personal Coaching
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {EXPLORE_COACHING_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className="flex flex-col justify-between rounded-2xl bg-pale-sage p-6"
                >
                  <div>
                    <span className="text-[12px] font-semibold uppercase tracking-[1.2px] text-dark-forest">
                      {tier.duration}
                    </span>
                    <h3 className="mt-2 font-serif text-[24px] font-semibold text-deep-charcoal">
                      {tier.name}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-deep-charcoal/85">
                      {tier.description}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-soft-sage/40 pt-4">
                    <span className="text-[20px] font-semibold tabular-nums text-deep-charcoal">
                      {formatNgn(tier.priceNgn)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPaystackNotice(
                          `Paystack checkout for ${tier.name} (${formatNgn(tier.priceNgn)}) is ready to wire with your Paystack keys.`
                        )
                      }
                      className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-burgundy px-5 text-[13.5px] font-semibold text-pure-white hover:bg-burgundy-hover"
                    >
                      Select Plan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
