"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Film,
  Lock,
  Moon,
  Play,
  Sparkles,
} from "lucide-react";
import { BRAND, formatNgn } from "@/lib/landing-data";
import type {
  EnrollmentDTO,
  MemberTrainingState,
  ProgramWorkoutDTO,
  TrainingProgramDTO,
} from "@/lib/training-queries";

interface TrainingHubProps {
  initialState: MemberTrainingState;
}

export function TrainingHub({ initialState }: TrainingHubProps) {
  const router = useRouter();
  const { programs, enrollments, workoutsByProgram, completedWorkoutIds, plannedDaysPerWeek, fitnessGoal } =
    initialState;

  // New users (no enrollments yet) automatically land on Explore Programs
  const [activeTab, setActiveTab] = useState<"my_training" | "explore">(
    enrollments.length > 0 ? "my_training" : "explore"
  );
  const [selectedProgramId, setSelectedProgramId] = useState<string>(
    enrollments[0]?.programId ?? ""
  );
  const [localWatchedIds, setLocalWatchedIds] = useState<Set<string>>(
    () =>
      new Set(
        enrollments.filter((e) => e.introVideoWatched).map((e) => e.programId)
      )
  );
  const [rewatchIntro, setRewatchIntro] = useState(false);
  const [enrollingSlug, setEnrollingSlug] = useState<string | null>(null);
  const [markingWatched, setMarkingWatched] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [lockMessage, setLockMessage] = useState<string | null>(null);

  const completedSet = useMemo(
    () => new Set(completedWorkoutIds),
    [completedWorkoutIds]
  );

  const enrollmentByProgramId = useMemo(() => {
    const map = new Map<string, EnrollmentDTO>();
    for (const e of enrollments) {
      map.set(e.programId, e);
    }
    return map;
  }, [enrollments]);

  const enrolledPrograms = useMemo(
    () => programs.filter((p) => enrollmentByProgramId.has(p.id)),
    [programs, enrollmentByProgramId]
  );

  const activeProgram: TrainingProgramDTO | undefined =
    enrolledPrograms.find((p) => p.id === selectedProgramId) ??
    enrolledPrograms[0];

  const activeWorkouts: ProgramWorkoutDTO[] = useMemo(
    () => (activeProgram ? workoutsByProgram[activeProgram.id] ?? [] : []),
    [activeProgram, workoutsByProgram]
  );

  // Calculate strict week unlocking:
  // Week 1 is unlocked. Week w+1 unlocks ONLY when completed active sessions in week w >= requiredDays(w).
  const weekStats = useMemo(() => {
    const stats = new Map<
      number,
      { totalActive: number; required: number; completed: number; isDone: boolean }
    >();
    const totalWeeks = activeProgram?.durationWeeks ?? 1;
    for (let w = 1; w <= totalWeeks; w++) {
      const weekActive = activeWorkouts.filter(
        (item) => item.weekNumber === w && !item.isRestDay
      );
      const completed = weekActive.filter((item) =>
        completedSet.has(item.id)
      ).length;
      const required = Math.min(plannedDaysPerWeek, Math.max(weekActive.length, 1));
      stats.set(w, {
        totalActive: weekActive.length,
        required,
        completed,
        isDone: completed >= required,
      });
    }
    return stats;
  }, [activeProgram, activeWorkouts, completedSet, plannedDaysPerWeek]);

  const maxUnlockedWeek = useMemo(() => {
    const totalWeeks = activeProgram?.durationWeeks ?? 1;
    let unlocked = 1;
    for (let w = 1; w < totalWeeks; w++) {
      if (weekStats.get(w)?.isDone) {
        unlocked = w + 1;
      } else {
        break;
      }
    }
    return unlocked;
  }, [activeProgram, weekStats]);

  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const effectiveSelectedWeek = Math.min(selectedWeek, maxUnlockedWeek);

  const selectedWeekWorkouts = useMemo(
    () => activeWorkouts.filter((w) => w.weekNumber === effectiveSelectedWeek),
    [activeWorkouts, effectiveSelectedWeek]
  );

  const totalActiveSessions = useMemo(
    () => activeWorkouts.filter((w) => !w.isRestDay).length,
    [activeWorkouts]
  );
  const totalCompletedSessions = useMemo(
    () =>
      activeWorkouts.filter((w) => !w.isRestDay && completedSet.has(w.id))
        .length,
    [activeWorkouts, completedSet]
  );
  const progressPct =
    totalActiveSessions > 0
      ? Math.round((totalCompletedSessions / totalActiveSessions) * 100)
      : 0;

  const nextWorkout =
    selectedWeekWorkouts.find((w) => !w.isRestDay && !completedSet.has(w.id)) ??
    selectedWeekWorkouts.find((w) => !w.isRestDay);

  const isIntroWatched = activeProgram
    ? localWatchedIds.has(activeProgram.id) ||
      Boolean(enrollmentByProgramId.get(activeProgram.id)?.introVideoWatched)
    : false;

  const showIntroVideoGate = Boolean(
    activeProgram && (!isIntroWatched || rewatchIntro)
  );

  const handleEnroll = async (program: TrainingProgramDTO) => {
    setEnrollingSlug(program.slug);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/training/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programSlug: program.slug }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not enroll right now.");
      }
      if (program.category === "personal_coaching") {
        router.push("/app/coaching");
        router.refresh();
        return;
      }
      setSelectedProgramId(program.id);
      setSelectedWeek(1);
      setRewatchIntro(false);
      setActiveTab("my_training");
      router.refresh();
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Could not complete enrollment."
      );
    } finally {
      setEnrollingSlug(null);
    }
  };

  const handleContinueFromIntro = async () => {
    if (!activeProgram) return;
    setMarkingWatched(true);
    try {
      await fetch("/api/training/intro-watched", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId: activeProgram.id }),
      });
      setLocalWatchedIds((prev) => new Set(prev).add(activeProgram.id));
      setRewatchIntro(false);
      setSelectedWeek(1);
      router.refresh();
    } finally {
      setMarkingWatched(false);
    }
  };

  const dreamBodyPrograms = programs.filter((p) => p.category === "dream_body");
  const coachingPrograms = programs.filter(
    (p) => p.category === "personal_coaching"
  );

  const currentWeekStat = weekStats.get(effectiveSelectedWeek) ?? {
    totalActive: 4,
    required: plannedDaysPerWeek,
    completed: 0,
    isDone: false,
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Minimal Page Header */}
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-[34px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
              Training
            </h1>
            <p className="text-[15.5px] text-muted-sage">
              Stronger with every session.
            </p>
          </div>
          <Link
            href="/app/coaching"
            className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-pale-sage px-4 text-[13.5px] font-semibold text-dark-forest transition-colors hover:bg-burgundy hover:text-pure-white"
          >
            Personal Coaching Hub
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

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
            {enrolledPrograms.length > 0 && (
              <span className="ml-1.5 rounded-full bg-pale-sage px-2 py-0.5 text-[11px] font-semibold tabular-nums text-dark-forest">
                {enrolledPrograms.length}
              </span>
            )}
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
        <>
          {!activeProgram ? (
            <div className="rounded-2xl bg-pale-sage p-8 text-center">
              <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                GET STARTED
              </span>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-deep-charcoal">
                Choose your first program
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[14.5px] text-muted-sage">
                Start with our free 2-Week Reset or explore the 8-Week Dream
                Body, 2-Month Sculpt, and 1-Month Personal Coaching tracks.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("explore")}
                className="mt-6 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-burgundy px-6 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover"
              >
                Explore Programs
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {/* Program Switcher (when enrolled in multiple programs) */}
              {enrolledPrograms.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {enrolledPrograms.map((prog) => {
                    const isCurrent = prog.id === activeProgram.id;
                    return (
                      <button
                        key={prog.id}
                        type="button"
                        onClick={() => {
                          setSelectedProgramId(prog.id);
                          setSelectedWeek(1);
                          setRewatchIntro(false);
                          setLockMessage(null);
                        }}
                        className={`h-10 shrink-0 cursor-pointer rounded-full px-4 text-[13px] font-semibold transition-colors ${
                          isCurrent
                            ? "bg-burgundy text-pure-white"
                            : "border border-neutral-border bg-pure-white text-muted-sage hover:bg-soft-mist hover:text-deep-charcoal"
                        }`}
                      >
                        {prog.title}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* STEP A: PROGRAM INTRO VIDEO FIRST */}
              {showIntroVideoGate ? (
                <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 rounded-2xl border border-neutral-border bg-pure-white p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                        <Film className="h-3.5 w-3.5" />
                        PROGRAM WALKTHROUGH VIDEO
                      </span>
                      <h2 className="mt-1 font-serif text-[28px] font-medium leading-tight text-deep-charcoal sm:text-[32px]">
                        {activeProgram.title}
                      </h2>
                    </div>
                    <span className="rounded-full bg-pale-sage px-3 py-1 text-[12px] font-semibold text-dark-forest">
                      {activeProgram.durationLabel}
                    </span>
                  </div>

                  <p className="text-[14.5px] leading-relaxed text-muted-sage">
                    {activeProgram.introSummary}
                  </p>

                  {/* Real HTML5 Video Player (Admin-managed default walkthrough) */}
                  <div className="overflow-hidden rounded-2xl border border-neutral-border bg-deep-charcoal">
                    <video
                      key={activeProgram.introVideoUrl}
                      src={activeProgram.introVideoUrl}
                      poster={activeProgram.coverImage}
                      controls
                      playsInline
                      preload="metadata"
                      className="aspect-video w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-col justify-between gap-4 rounded-xl bg-pale-sage/80 p-4 sm:flex-row sm:items-center">
                    <div className="text-[13.5px] text-deep-charcoal">
                      <p className="font-semibold">
                        How progression works
                      </p>
                      <p className="mt-0.5 text-muted-sage">
                        Start with Week 1 below. Complete your{" "}
                        <strong className="text-deep-charcoal">
                          {plannedDaysPerWeek} planned sessions
                        </strong>{" "}
                        each week to unlock the next week.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={markingWatched}
                      onClick={handleContinueFromIntro}
                      className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-burgundy px-6 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover disabled:opacity-60"
                    >
                      {markingWatched
                        ? "Opening Week 1..."
                        : "Next: Go to Week 1 Exercises"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </section>
              ) : (
                /* STEP B: ACTIVE PROGRAM + WEEK-LOCKED SCHEDULE */
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                  {/* Main Column (8 cols) */}
                  <div className="flex flex-col gap-8 lg:col-span-8">
                    {/* Compact Active Program Banner (Pale Sage) */}
                    <section className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl bg-pale-sage sm:grid-cols-12">
                      <div className="flex flex-col justify-between gap-5 p-6 sm:col-span-7 sm:p-7">
                        <div>
                          <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                            {activeProgram.category === "personal_coaching"
                              ? "PERSONAL COACHING"
                              : "YOUR ACTIVE PROGRAM"}
                          </span>
                          <h2 className="mt-1.5 font-serif text-[28px] font-medium leading-tight text-deep-charcoal">
                            {activeProgram.title}
                          </h2>
                          <p className="mt-1 text-[13.5px] tabular-nums text-muted-sage">
                            Week {maxUnlockedWeek} of {activeProgram.durationWeeks}{" "}
                            &middot; {progressPct}% completed
                          </p>
                          <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-pure-white/80">
                            <div
                              style={{ width: `${Math.max(progressPct, 4)}%` }}
                              className="h-full rounded-full bg-burgundy transition-all duration-300"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          {nextWorkout && (
                            <Link
                              href={`/app/training/workouts/${nextWorkout.id}/play`}
                              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-burgundy px-6 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
                            >
                              Continue training
                              <ArrowRight className="h-4 w-4" />
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => setRewatchIntro(true)}
                            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-soft-sage/70 bg-pure-white/80 px-4 text-[13px] font-semibold text-deep-charcoal hover:bg-pure-white"
                          >
                            <Film className="h-3.5 w-3.5 text-burgundy" />
                            Intro Video
                          </button>
                        </div>
                      </div>

                      <div className="relative min-h-[190px] bg-soft-mist sm:col-span-5">
                        <Image
                          src={activeProgram.coverImage}
                          alt={activeProgram.title}
                          fill
                          priority
                          sizes="(max-width: 640px) 100vw, 320px"
                          className="object-cover"
                        />
                      </div>
                    </section>

                    {/* Your Schedule + Strict Week-Locked Selector */}
                    <section className="flex flex-col gap-5">
                      <div className="flex items-baseline justify-between gap-3">
                        <h2 className="font-serif text-[26px] font-medium text-deep-charcoal">
                          Your schedule
                        </h2>
                        <span className="text-[13px] font-medium text-muted-sage tabular-nums">
                          Week {effectiveSelectedWeek} of{" "}
                          {activeProgram.durationWeeks}
                        </span>
                      </div>

                      {/* Scrollable Week Pills with Lock Icons */}
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {Array.from(
                          { length: activeProgram.durationWeeks },
                          (_, i) => i + 1
                        ).map((w) => {
                          const isLocked = w > maxUnlockedWeek;
                          const isSelected = w === effectiveSelectedWeek;
                          const isCompleted = weekStats.get(w)?.isDone;
                          return (
                            <button
                              key={w}
                              type="button"
                              onClick={() => {
                                if (isLocked) {
                                  const prevStat = weekStats.get(w - 1);
                                  const needed = prevStat?.required ?? plannedDaysPerWeek;
                                  const done = prevStat?.completed ?? 0;
                                  setLockMessage(
                                    `Week ${w} is locked. Complete ${needed} planned Week ${w - 1} sessions (${done}/${needed} done) to unlock Week ${w}.`
                                  );
                                  return;
                                }
                                setLockMessage(null);
                                setSelectedWeek(w);
                              }}
                              className={`inline-flex h-10 min-w-[56px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg px-3.5 text-[13px] font-semibold tabular-nums transition-colors ${
                                isSelected
                                  ? "bg-burgundy text-pure-white"
                                  : isLocked
                                    ? "border border-neutral-border bg-soft-mist/80 text-muted-sage/75"
                                    : "border border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                              }`}
                            >
                              W{w}
                              {isLocked && (
                                <Lock className="h-3 w-3" aria-hidden="true" />
                              )}
                              {!isLocked && isCompleted && !isSelected && (
                                <Check
                                  className="h-3.5 w-3.5 text-dark-forest"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {lockMessage && (
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-border bg-soft-mist px-4 py-3 text-[13.5px] text-deep-charcoal">
                          <span className="inline-flex items-center gap-2">
                            <Lock className="h-4 w-4 shrink-0 text-burgundy" />
                            {lockMessage}
                          </span>
                          <button
                            type="button"
                            onClick={() => setLockMessage(null)}
                            className="cursor-pointer text-[12.5px] font-semibold text-burgundy"
                          >
                            Dismiss
                          </button>
                        </div>
                      )}

                      {/* Clean Horizontal Workout Rows with Stylized Figures */}
                      <div className="flex flex-col divide-y divide-neutral-border rounded-2xl border border-neutral-border bg-pure-white">
                        {selectedWeekWorkouts.map((workout) => {
                          const isDone = completedSet.has(workout.id);
                          const isNext = nextWorkout?.id === workout.id;

                          if (workout.isRestDay) {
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
                                      {workout.description}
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
                                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-pale-sage">
                                  <Image
                                    src={workout.figureImage}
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
                                        <Check
                                          className="h-3.5 w-3.5"
                                          strokeWidth={2.4}
                                        />
                                        Completed
                                      </span>
                                    )}
                                    {!isDone && isNext && (
                                      <span className="rounded-full bg-burgundy-tint px-2.5 py-0.5 text-[11.5px] font-semibold text-burgundy">
                                        Up next
                                      </span>
                                    )}
                                    {!isDone && !isNext && (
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
                        WEEK {effectiveSelectedWeek} PROGRESS
                      </p>
                      <p className="mt-2 text-[26px] font-semibold tabular-nums text-deep-charcoal">
                        {currentWeekStat.completed} of {currentWeekStat.required}{" "}
                        <span className="text-[14px] font-normal text-muted-sage">
                          planned days done
                        </span>
                      </p>
                      <p className="mt-2 text-[13px] leading-relaxed text-muted-sage">
                        {currentWeekStat.isDone
                          ? effectiveSelectedWeek < activeProgram.durationWeeks
                            ? `Week ${effectiveSelectedWeek} complete — Week ${effectiveSelectedWeek + 1} is now unlocked!`
                            : "Amazing work completing this program week."
                          : `Complete ${currentWeekStat.required - currentWeekStat.completed} more session${currentWeekStat.required - currentWeekStat.completed === 1 ? "" : "s"} to unlock Week ${Math.min(effectiveSelectedWeek + 1, activeProgram.durationWeeks)}.`}
                      </p>
                      {fitnessGoal && (
                        <p className="mt-3 border-t border-neutral-border pt-3 text-[12.5px] text-muted-sage">
                          Your goal:{" "}
                          <strong className="text-deep-charcoal">
                            {fitnessGoal}
                          </strong>
                        </p>
                      )}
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
                        Focus on slow, controlled lowering phases this week.
                        Quality repetitions build more strength than rushing
                        through sets.
                      </p>
                    </div>
                  </aside>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* TAB 2: EXPLORE PROGRAMS (Fixed DB Programs — 2W Free, 8W, 2M, 1M Personal Coaching) */}
      {activeTab === "explore" && (
        <div className="flex flex-col gap-10">
          {statusMessage && (
            <div className="flex items-center justify-between gap-4 rounded-xl bg-pale-sage px-5 py-3.5 text-[13.5px] text-deep-charcoal">
              <span>{statusMessage}</span>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                className="cursor-pointer font-semibold text-burgundy"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Dream Body Programs */}
          <section className="flex flex-col gap-4">
            <div>
              <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                STRUCTURED PROGRAMS
              </span>
              <h2 className="mt-1 font-serif text-[28px] font-medium text-deep-charcoal">
                Dream Body Programs
              </h2>
              <p className="mt-1 text-[14.5px] text-muted-sage">
                Start with the free 2-Week Reset or test our 8-Week Dream Body
                and 2-Month Sculpt tracks.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {dreamBodyPrograms.map((program) => {
                const isEnrolled = enrollmentByProgramId.has(program.id);
                const isEnrolling = enrollingSlug === program.slug;
                return (
                  <div
                    key={program.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-border bg-pure-white"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full bg-pale-sage">
                        <Image
                          src={program.coverImage}
                          alt={program.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 330px"
                          className="object-cover"
                        />
                      </div>
                      <div className="p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[12px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
                            {program.durationLabel}
                          </span>
                          {isEnrolled ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-pale-sage px-2.5 py-0.5 text-[11px] font-semibold text-dark-forest">
                              <Check className="h-3 w-3" />
                              Enrolled
                            </span>
                          ) : program.isFree ? (
                            <span className="rounded-full bg-pale-sage px-2.5 py-0.5 text-[11px] font-semibold text-dark-forest">
                              Free
                            </span>
                          ) : program.isTestUnlocked ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-burgundy-tint px-2.5 py-0.5 text-[11px] font-semibold text-burgundy">
                              <Sparkles className="h-3 w-3" />
                              Unlocked for testing
                            </span>
                          ) : null}
                        </div>

                        <h3 className="mt-3 font-serif text-[24px] font-semibold text-deep-charcoal">
                          {program.title}
                        </h3>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-sage">
                          {program.description}
                        </p>
                        <p className="mt-4 text-[20px] font-semibold tabular-nums text-deep-charcoal">
                          {program.isFree ? "Free" : formatNgn(program.priceNgn)}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6">
                      {isEnrolled ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProgramId(program.id);
                            setActiveTab("my_training");
                          }}
                          className="h-11 w-full cursor-pointer rounded-xl bg-pale-sage text-[13.5px] font-semibold text-dark-forest hover:opacity-95"
                        >
                          Open in My Training
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isEnrolling}
                          onClick={() => handleEnroll(program)}
                          className="h-11 w-full cursor-pointer rounded-xl bg-burgundy text-[13.5px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
                        >
                          {isEnrolling
                            ? "Enrolling..."
                            : program.isFree
                              ? "Start Free 2-Week Program"
                              : "Enroll & Preview Program"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Personal Coaching */}
          <section className="flex flex-col gap-4">
            <div>
              <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-dark-forest">
                1-ON-1 GUIDANCE
              </span>
              <h2 className="mt-1 font-serif text-[28px] font-medium text-deep-charcoal">
                Personal Coaching
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {coachingPrograms.map((tier) => {
                const isEnrolled = enrollmentByProgramId.has(tier.id);
                const isEnrolling = enrollingSlug === tier.slug;
                return (
                  <div
                    key={tier.id}
                    className="grid grid-cols-1 overflow-hidden rounded-2xl bg-pale-sage md:grid-cols-12"
                  >
                    <div className="flex flex-col justify-between p-6 sm:p-7 md:col-span-8">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-[12px] font-semibold uppercase tracking-[1.2px] text-dark-forest">
                            {tier.durationLabel}
                          </span>
                          {isEnrolled ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-pure-white px-2.5 py-0.5 text-[11px] font-semibold text-dark-forest">
                              <Check className="h-3 w-3" />
                              Enrolled
                            </span>
                          ) : tier.isTestUnlocked ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-pure-white px-2.5 py-0.5 text-[11px] font-semibold text-burgundy">
                              <Sparkles className="h-3 w-3" />
                              Unlocked for testing
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-2 font-serif text-[26px] font-semibold text-deep-charcoal">
                          {tier.title}
                        </h3>
                        <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-deep-charcoal/85">
                          {tier.description}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-soft-sage/40 pt-4">
                        <span className="text-[22px] font-semibold tabular-nums text-deep-charcoal">
                          {formatNgn(tier.priceNgn)}
                        </span>
                        {isEnrolled ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProgramId(tier.id);
                              setActiveTab("my_training");
                            }}
                            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-pure-white px-6 text-[13.5px] font-semibold text-dark-forest"
                          >
                            Open Coaching Plan
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isEnrolling}
                            onClick={() => handleEnroll(tier)}
                            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-burgundy px-6 text-[13.5px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
                          >
                            {isEnrolling
                              ? "Enrolling..."
                              : "Enroll & Watch Coaching Intro"}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="relative min-h-[200px] bg-soft-mist md:col-span-4">
                      <Image
                        src={tier.coverImage}
                        alt={tier.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 340px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
