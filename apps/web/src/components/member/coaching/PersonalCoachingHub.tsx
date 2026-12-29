"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Loader2,
  Play,
  RefreshCw,
  ShoppingBasket,
  Sparkles,
  TrendingUp,
  Utensils,
  X,
} from "lucide-react";
import type { GroceryCategory, MealPlanDay } from "@atelier/db";
import type { CoachingExercise, CoachingGuide } from "@/lib/coaching-guides";
import { formatNgn } from "@/lib/landing-data";

type PillarKey = "workout" | "meal" | "progress" | "checkin";

interface MealPlanDTO {
  source: string;
  locationCountry: string;
  cuisinePreference: string;
  dailyCalorieTarget: number;
  dailyProteinGrams: number;
  planSummary: string;
  days: MealPlanDay[];
  groceryList: GroceryCategory[];
}

interface CheckInDTO {
  id: string;
  weekNumber: number;
  weightKg: string | null;
  waistCm: string | null;
  notes: string | null;
  recordedAt: string;
}

interface PersonalCoachingHubProps {
  firstName: string;
  guide: CoachingGuide;
  initialCompletedExerciseIds: string[];
  initialMealPlan: MealPlanDTO | null;
  profileSummary: {
    locationCountry: string;
    foodAllergies: string;
    dietaryPreference: string;
    focusAreas: string[];
    startingWeightKg: string | null;
  };
  recentCheckIns: CheckInDTO[];
}

export function PersonalCoachingHub({
  firstName,
  guide,
  initialCompletedExerciseIds,
  initialMealPlan,
  profileSummary,
  recentCheckIns,
}: PersonalCoachingHubProps) {
  const [activePillar, setActivePillar] = useState<PillarKey>("workout");
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [openDayKey, setOpenDayKey] = useState<string>("monday");
  const [completedIds, setCompletedIds] = useState<Set<string>>(
    () => new Set(initialCompletedExerciseIds)
  );
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [activeDemo, setActiveDemo] = useState<CoachingExercise | null>(null);

  // Meal Plan + Grocery List state
  const [mealPlan, setMealPlan] = useState<MealPlanDTO | null>(initialMealPlan);
  const [mealView, setMealView] = useState<"meals" | "grocery">("meals");
  const [selectedMealDay, setSelectedMealDay] = useState<string>(
    initialMealPlan?.days[0]?.day ?? "Monday"
  );
  const [checkedGroceries, setCheckedGroceries] = useState<Set<string>>(
    () => new Set()
  );
  const [regeneratingMeal, setRegeneratingMeal] = useState(false);

  const currentWeek =
    guide.weeks.find((w) => w.weekNumber === selectedWeek) ?? guide.weeks[0];

  const totalExercises = useMemo(
    () =>
      guide.weeks.reduce(
        (acc, w) =>
          acc + w.days.reduce((dAcc, d) => dAcc + d.exercises.length, 0),
        0
      ),
    [guide]
  );

  const completedCount = completedIds.size;
  const overallProgressPct =
    totalExercises > 0
      ? Math.min(100, Math.round((completedCount / totalExercises) * 100))
      : 0;

  const weekProgressMap = useMemo(() => {
    const map = new Map<number, { done: number; total: number; pct: number }>();
    for (const w of guide.weeks) {
      const total = w.days.reduce((sum, d) => sum + d.exercises.length, 0);
      const done = w.days.reduce(
        (sum, d) =>
          sum + d.exercises.filter((ex) => completedIds.has(ex.id)).length,
        0
      );
      map.set(w.weekNumber, {
        done,
        total,
        pct: total > 0 ? Math.round((done / total) * 100) : 0,
      });
    }
    return map;
  }, [guide, completedIds]);

  async function toggleExerciseDone(
    weekNumber: number,
    dayKey: "monday" | "tuesday" | "wednesday" | "thursday" | "friday",
    exerciseId: string
  ) {
    const nextCompleted = !completedIds.has(exerciseId);
    setTogglingId(exerciseId);

    // Optimistic UI update so Progress updates immediately
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (nextCompleted) next.add(exerciseId);
      else next.delete(exerciseId);
      return next;
    });

    try {
      const res = await fetch("/api/coaching/exercise-toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level: guide.level,
          weekNumber,
          dayKey,
          exerciseId,
          completed: nextCompleted,
        }),
      });
      if (!res.ok) {
        // Revert on error
        setCompletedIds((prev) => {
          const next = new Set(prev);
          if (nextCompleted) next.delete(exerciseId);
          else next.add(exerciseId);
          return next;
        });
      }
    } catch {
      setCompletedIds((prev) => {
        const next = new Set(prev);
        if (nextCompleted) next.delete(exerciseId);
        else next.add(exerciseId);
        return next;
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function handleRegenerateMealPlan() {
    setRegeneratingMeal(true);
    try {
      const res = await fetch("/api/coaching/meal-plan", { method: "POST" });
      if (res.ok) {
        const json = (await res.json()) as { mealPlan?: MealPlanDTO };
        if (json.mealPlan) {
          setMealPlan(json.mealPlan);
          setSelectedMealDay(json.mealPlan.days[0]?.day ?? "Monday");
        }
      }
    } finally {
      setRegeneratingMeal(false);
    }
  }

  function toggleGrocery(key: string) {
    setCheckedGroceries((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const activeMealDayObj =
    mealPlan?.days.find((d) => d.day === selectedMealDay) ?? mealPlan?.days[0];

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[1.6px] text-dark-forest">
            PERSONAL COACHING · {guide.level.toUpperCase()} TRACK
          </p>
          <h1 className="mt-1 font-serif text-[34px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
            Your Coaching{" "}
            <span className="italic font-normal text-burgundy">Hub.</span>
          </h1>
          <p className="mt-1.5 text-[14.5px] text-muted-sage">
            Welcome back, {firstName}. Everything for your weight-loss journey
            in four focused spaces.
          </p>
        </div>

        <Link
          href="/app/choose-program"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 self-start rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[13px] font-semibold text-deep-charcoal transition-colors hover:bg-soft-mist sm:self-auto"
        >
          Explore other programs
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 4 Core Pillars Selector Grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(
          [
            {
              key: "workout",
              title: "Workout Guide",
              subtitle: `${guide.label.replace(" Workout Guide", "")} · Weeks 1–4`,
              icon: Dumbbell,
            },
            {
              key: "meal",
              title: "Meal Guide",
              subtitle: `${mealPlan?.dailyCalorieTarget ?? 1650} kcal + Grocery List`,
              icon: Utensils,
            },
            {
              key: "progress",
              title: "Progress",
              subtitle: `${overallProgressPct}% complete (${completedCount}/${totalExercises})`,
              icon: TrendingUp,
            },
            {
              key: "checkin",
              title: "Weekly Check-in",
              subtitle: `${recentCheckIns.length} logged`,
              icon: CalendarCheck,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activePillar === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActivePillar(item.key)}
              className={`flex min-h-[92px] cursor-pointer flex-col justify-between rounded-[16px] border p-4 text-left transition-all ${
                active
                  ? "border-burgundy bg-burgundy text-pure-white shadow-xs"
                  : "border-neutral-border bg-pure-white text-deep-charcoal hover:border-soft-sage hover:bg-soft-mist/60"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${
                  active ? "text-pure-white" : "text-burgundy"
                }`}
              />
              <div className="mt-3">
                <p className="text-[14.5px] font-semibold">{item.title}</p>
                <p
                  className={`mt-0.5 text-[12px] ${
                    active ? "text-pure-white/85" : "text-muted-sage"
                  }`}
                >
                  {item.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* PILLAR 1: WORKOUT GUIDE (COACH-AUTHORED, FIXED BY EXPERIENCE LEVEL) */}
      {activePillar === "workout" && (
        <section className="flex flex-col gap-6">
          <div className="rounded-[18px] bg-pale-sage p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-dark-forest">
                  COACH-AUTHORED PLAN · NOT AI
                </p>
                <h2 className="mt-1 font-serif text-[26px] font-medium text-deep-charcoal">
                  {guide.label}
                </h2>
                <p className="mt-1 text-[13.5px] text-muted-sage">
                  {guide.subtitle}
                </p>
              </div>
              <div className="shrink-0 rounded-xl bg-pure-white/90 px-4 py-3 text-right">
                <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
                  Exercises Done
                </p>
                <p className="font-serif text-[26px] font-medium text-burgundy tabular-nums">
                  {completedCount} / {totalExercises}
                </p>
              </div>
            </div>

            {/* Week 1 - Week 4 Selector */}
            <div className="mt-5 grid grid-cols-4 gap-2">
              {guide.weeks.map((week) => {
                const isSelected = week.weekNumber === selectedWeek;
                const stat = weekProgressMap.get(week.weekNumber);
                return (
                  <button
                    key={week.weekNumber}
                    type="button"
                    onClick={() => {
                      setSelectedWeek(week.weekNumber);
                      setOpenDayKey("monday");
                    }}
                    className={`flex min-h-[54px] cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2 transition-all ${
                      isSelected
                        ? "border-burgundy bg-burgundy text-pure-white"
                        : "border-soft-sage/60 bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                    }`}
                  >
                    <span className="text-[13px] font-semibold">
                      Week {week.weekNumber}
                    </span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isSelected ? "text-pure-white/85" : "text-muted-sage"
                      }`}
                    >
                      {stat?.pct ?? 0}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Week Heading */}
          <div>
            <h3 className="font-serif text-[24px] font-medium text-deep-charcoal">
              {currentWeek.title}
            </h3>
            <p className="text-[13.5px] text-muted-sage">
              {currentWeek.subtitle} Tap a day to expand your exercises and mark
              each one <strong>Done</strong>.
            </p>
          </div>

          {/* Expandable Day Dropdowns (Monday - Friday) */}
          <div className="flex flex-col gap-3">
            {currentWeek.days.map((day) => {
              const isOpen = openDayKey === day.dayKey;
              const dayDoneCount = day.exercises.filter((ex) =>
                completedIds.has(ex.id)
              ).length;
              const allDone = dayDoneCount === day.exercises.length;

              return (
                <div
                  key={day.dayKey}
                  className="overflow-hidden rounded-[16px] border border-neutral-border bg-pure-white"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDayKey(isOpen ? "" : day.dayKey)
                    }
                    className="flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-soft-mist/60"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                          allDone
                            ? "bg-dark-forest text-pure-white"
                            : "bg-pale-sage text-dark-forest"
                        }`}
                      >
                        {allDone ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          day.dayLabel.slice(0, 3)
                        )}
                      </span>
                      <div>
                        <p className="text-[15px] font-semibold text-deep-charcoal">
                          {day.dayLabel} — {day.focus}
                        </p>
                        <p className="text-[12.5px] text-muted-sage tabular-nums">
                          {day.durationMinutes} min · {dayDoneCount}/
                          {day.exercises.length} exercises done
                        </p>
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 text-muted-sage" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-sage" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-neutral-border border-t border-neutral-border bg-soft-mist/30">
                      {day.exercises.map((ex) => {
                        const isDone = completedIds.has(ex.id);
                        return (
                          <div
                            key={ex.id}
                            className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
                          >
                            <div className="flex items-start gap-3.5">
                              <button
                                type="button"
                                onClick={() => setActiveDemo(ex)}
                                className="group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-neutral-border bg-pale-sage"
                                title={`Watch ${ex.name} demo`}
                              >
                                <Image
                                  src={ex.figureImage}
                                  alt={ex.name}
                                  fill
                                  sizes="64px"
                                  className="object-cover"
                                />
                                <span className="absolute inset-0 flex items-center justify-center bg-deep-charcoal/30 text-pure-white transition-colors group-hover:bg-burgundy/60">
                                  <Play className="h-4 w-4 fill-current" />
                                </span>
                              </button>

                              <div>
                                <p
                                  className={`text-[15px] font-semibold ${
                                    isDone
                                      ? "text-muted-sage line-through"
                                      : "text-deep-charcoal"
                                  }`}
                                >
                                  {ex.name}
                                </p>
                                <p className="mt-0.5 text-[13px] font-semibold text-burgundy">
                                  {ex.sets} · {ex.reps} · {ex.rest}
                                </p>
                                <p className="mt-1 text-[12.5px] text-muted-sage">
                                  {ex.coachingCue}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 sm:shrink-0">
                              <button
                                type="button"
                                onClick={() => setActiveDemo(ex)}
                                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] border border-neutral-border bg-pure-white px-3.5 text-[12.5px] font-semibold text-deep-charcoal hover:bg-soft-mist"
                              >
                                <Play className="h-3.5 w-3.5 text-burgundy" />
                                Demo
                              </button>

                              <button
                                type="button"
                                disabled={togglingId === ex.id}
                                onClick={() =>
                                  toggleExerciseDone(
                                    currentWeek.weekNumber,
                                    day.dayKey,
                                    ex.id
                                  )
                                }
                                className={`inline-flex h-10 min-w-[96px] cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-4 text-[13px] font-semibold transition-colors ${
                                  isDone
                                    ? "bg-dark-forest text-pure-white hover:bg-dark-forest/90"
                                    : "bg-burgundy text-pure-white hover:bg-burgundy-hover"
                                }`}
                              >
                                {isDone ? (
                                  <>
                                    <Check className="h-4 w-4" />
                                    Done
                                  </>
                                ) : (
                                  "Mark Done"
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PILLAR 2: AI MEAL GUIDE + GROCERY LIST */}
      {activePillar === "meal" && mealPlan && (
        <section className="flex flex-col gap-6">
          <div className="rounded-[18px] bg-pale-sage p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[1.4px] text-dark-forest">
                  <Sparkles className="h-3.5 w-3.5" />
                  PERSONALIZED FOR {mealPlan.locationCountry.toUpperCase()} ·{" "}
                  {profileSummary.dietaryPreference.toUpperCase()}
                </p>
                <h2 className="mt-1 font-serif text-[28px] font-medium text-deep-charcoal">
                  Your Weight-Loss Meal Guide
                </h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted-sage">
                  {mealPlan.planSummary}
                </p>
              </div>

              <button
                type="button"
                disabled={regeneratingMeal}
                onClick={handleRegenerateMealPlan}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[10px] border border-soft-sage bg-pure-white px-4 text-[13px] font-semibold text-deep-charcoal transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-60"
              >
                {regeneratingMeal ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Refresh Plan
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-pure-white/90 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
                  Daily Target
                </p>
                <p className="mt-0.5 font-serif text-[24px] font-medium text-deep-charcoal tabular-nums">
                  ~{mealPlan.dailyCalorieTarget} kcal
                </p>
              </div>
              <div className="rounded-xl bg-pure-white/90 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
                  Protein Target
                </p>
                <p className="mt-0.5 font-serif text-[24px] font-medium text-burgundy tabular-nums">
                  ~{mealPlan.dailyProteinGrams}g / day
                </p>
              </div>
              <div className="col-span-2 rounded-xl bg-pure-white/90 p-3.5 sm:col-span-1">
                <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
                  Allergies Excluded
                </p>
                <p className="mt-1 truncate text-[14px] font-semibold text-dark-forest">
                  {profileSummary.foodAllergies || "None"}
                </p>
              </div>
            </div>

            {/* Sub-tabs: Daily Meals vs Grocery List */}
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setMealView("meals")}
                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] px-4 text-[13.5px] font-semibold transition-colors ${
                  mealView === "meals"
                    ? "bg-burgundy text-pure-white"
                    : "bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                }`}
              >
                <Utensils className="h-4 w-4" />
                7-Day Meal Plan
              </button>
              <button
                type="button"
                onClick={() => setMealView("grocery")}
                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] px-4 text-[13.5px] font-semibold transition-colors ${
                  mealView === "grocery"
                    ? "bg-burgundy text-pure-white"
                    : "bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                }`}
              >
                <ShoppingBasket className="h-4 w-4" />
                Weekly Grocery List
              </button>
            </div>
          </div>

          {mealView === "meals" && (
            <>
              {/* Day Pills */}
              <div className="flex gap-2 overflow-x-auto pb-1">
                {mealPlan.days.map((d) => {
                  const selected = d.day === activeMealDayObj?.day;
                  return (
                    <button
                      key={d.day}
                      type="button"
                      onClick={() => setSelectedMealDay(d.day)}
                      className={`h-10 shrink-0 cursor-pointer rounded-full border px-4 text-[13px] font-semibold transition-all ${
                        selected
                          ? "border-burgundy bg-burgundy text-pure-white"
                          : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                      }`}
                    >
                      {d.day}
                    </button>
                  );
                })}
              </div>

              {activeMealDayObj && (
                <div className="flex flex-col gap-3">
                  <p className="text-[13.5px] font-medium text-muted-sage">
                    <strong className="text-deep-charcoal">
                      {activeMealDayObj.day}:
                    </strong>{" "}
                    {activeMealDayObj.focus}
                  </p>

                  {activeMealDayObj.meals.map((meal, idx) => (
                    <div
                      key={`${activeMealDayObj.day}-${idx}`}
                      className="rounded-[16px] border border-neutral-border bg-pure-white p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span className="rounded-full bg-soft-mist px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[1.2px] text-dark-forest">
                            {meal.mealType}
                          </span>
                          <h3 className="mt-2 font-serif text-[22px] font-medium text-deep-charcoal">
                            {meal.title}
                          </h3>
                        </div>
                        <div className="text-right text-[12.5px] font-semibold text-muted-sage tabular-nums">
                          <p className="text-deep-charcoal">
                            {meal.calories} kcal
                          </p>
                          <p>{meal.proteinGrams}g protein</p>
                        </div>
                      </div>

                      <p className="mt-2.5 rounded-xl bg-soft-mist/70 px-3.5 py-2.5 text-[13.5px] font-medium text-deep-charcoal">
                        <strong>Portion:</strong> {meal.portion}
                      </p>
                      <p className="mt-2 text-[13px] text-muted-sage">
                        {meal.prepNote}
                      </p>

                      {/* Optional Cookbook Upsell Link (Does NOT unlock Cookbook) */}
                      {meal.cookbookSlug && (
                        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-burgundy/20 bg-burgundy-tint/60 px-3.5 py-2.5">
                          <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-burgundy">
                            <BookOpen className="h-4 w-4 shrink-0" />
                            Want step-by-step cooking instructions? Available in
                            The Cookbook
                            {meal.cookbookPriceNgn
                              ? ` (${formatNgn(meal.cookbookPriceNgn)})`
                              : ""}
                            .
                          </span>
                          <Link
                            href={`/app/cookbook/${meal.cookbookSlug}`}
                            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-burgundy underline underline-offset-4"
                          >
                            View in Cookbook →
                          </Link>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {mealView === "grocery" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {mealPlan.groceryList.map((group) => (
                <div
                  key={group.category}
                  className="rounded-[16px] border border-neutral-border bg-pure-white p-5"
                >
                  <h3 className="font-serif text-[21px] font-medium text-deep-charcoal">
                    {group.category}
                  </h3>
                  <ul className="mt-3.5 flex flex-col gap-2.5">
                    {group.items.map((item) => {
                      const key = `${group.category}-${item.name}`;
                      const checked = checkedGroceries.has(key);
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() => toggleGrocery(key)}
                            className="flex w-full cursor-pointer items-start gap-2.5 text-left"
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                checked
                                  ? "border-dark-forest bg-dark-forest text-pure-white"
                                  : "border-neutral-border bg-pure-white"
                              }`}
                            >
                              {checked && <Check className="h-3.5 w-3.5" />}
                            </span>
                            <span className="text-[13.5px]">
                              <span
                                className={
                                  checked
                                    ? "text-muted-sage line-through"
                                    : "font-medium text-deep-charcoal"
                                }
                              >
                                {item.name}
                              </span>
                              <span className="ml-1.5 text-[12px] text-muted-sage">
                                ({item.quantity})
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* PILLAR 3: PROGRESS (AUTO-UPDATED FROM WORKOUTS) */}
      {activePillar === "progress" && (
        <section className="flex flex-col gap-5">
          <div className="rounded-[18px] bg-pale-sage p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-dark-forest">
              LIVE COACHING PROGRESS
            </p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-[32px] font-medium text-deep-charcoal tabular-nums">
                  {overallProgressPct}% complete
                </h2>
                <p className="text-[14px] text-muted-sage">
                  {completedCount} of {totalExercises} exercises marked Done in
                  your {guide.label}.
                </p>
              </div>
              <Link
                href="/app/progress"
                className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover"
              >
                Full Progress Timeline
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-pure-white">
              <div
                style={{ width: `${overallProgressPct}%` }}
                className="h-full rounded-full bg-burgundy transition-all duration-300"
              />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {guide.weeks.map((w) => {
                const stat = weekProgressMap.get(w.weekNumber);
                return (
                  <div
                    key={w.weekNumber}
                    className="rounded-xl bg-pure-white/90 p-4"
                  >
                    <p className="text-[12px] font-semibold text-muted-sage">
                      Week {w.weekNumber}
                    </p>
                    <p className="mt-1 font-serif text-[24px] font-medium text-deep-charcoal tabular-nums">
                      {stat?.pct ?? 0}%
                    </p>
                    <p className="text-[12px] text-muted-sage tabular-nums">
                      {stat?.done ?? 0}/{stat?.total ?? 0} exercises
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* PILLAR 4: WEEKLY CHECK-IN */}
      {activePillar === "checkin" && (
        <section className="flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-4 rounded-[18px] bg-pale-sage p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-dark-forest">
                WEEKLY ACCOUNTABILITY
              </p>
              <h2 className="mt-1 font-serif text-[28px] font-medium text-deep-charcoal">
                Weekly Check-in
              </h2>
              <p className="mt-1 max-w-xl text-[14px] text-muted-sage">
                Log your weekly weight, optional waist measurement, energy, and
                questions so your coach can review and guide your next week.
              </p>
            </div>
            <Link
              href="/app/progress/check-in"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[10px] bg-burgundy px-6 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover"
            >
              Submit Weekly Check-in
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recentCheckIns.length > 0 ? (
            <div className="rounded-[16px] border border-neutral-border bg-pure-white">
              <div className="border-b border-neutral-border px-5 py-3.5">
                <p className="text-[13px] font-semibold text-deep-charcoal">
                  Recent Check-ins
                </p>
              </div>
              <div className="divide-y divide-neutral-border">
                {recentCheckIns.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-deep-charcoal">
                        Week {c.weekNumber}
                      </p>
                      <p className="text-[12.5px] text-muted-sage">
                        {c.notes || "Check-in logged"}
                      </p>
                    </div>
                    <div className="text-right text-[13px] font-semibold text-deep-charcoal tabular-nums">
                      {c.weightKg ? `${c.weightKg} kg` : "—"}
                      {c.waistCm ? ` · ${c.waistCm} cm waist` : ""}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-[16px] border border-neutral-border bg-pure-white p-6 text-center">
              <p className="text-[14.5px] text-muted-sage">
                No weekly check-ins logged yet. Submit your first check-in at
                the end of Week 1.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Exercise Video / Figure Demo Modal */}
      {activeDemo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeDemo.name} demonstration`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-[20px] bg-pure-white shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border px-5 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[1.3px] text-dark-forest">
                  EXERCISE DEMONSTRATION
                </p>
                <h3 className="font-serif text-[22px] font-medium text-deep-charcoal">
                  {activeDemo.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDemo(null)}
                aria-label="Close demo"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-soft-mist text-deep-charcoal hover:bg-pale-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-video w-full bg-deep-charcoal">
              <video
                src={activeDemo.demoVideoUrl}
                poster={activeDemo.figureImage}
                controls
                playsInline
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5">
              <p className="text-[13.5px] font-semibold text-burgundy">
                {activeDemo.sets} · {activeDemo.reps} · {activeDemo.rest}
              </p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-muted-sage">
                {activeDemo.coachingCue}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
