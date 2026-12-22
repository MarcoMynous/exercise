"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Pause,
  Play,
  Plus,
  SkipForward,
  Timer,
  X,
} from "lucide-react";
import type { WorkoutItem } from "@/lib/member-data";
import { SuccessState } from "@/components/member/shared/SuccessState";

export function WorkoutPlayer({
  workout,
  dbWorkoutId,
  videoUrl,
}: {
  workout: WorkoutItem;
  dbWorkoutId?: string;
  videoUrl?: string;
}) {
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [completedSets, setCompletedSets] = useState<Record<string, boolean[]>>(
    () =>
      Object.fromEntries(
        workout.exercises.map((ex) => [ex.id, Array(ex.sets).fill(false)])
      )
  );
  const [restSecondsLeft, setRestSecondsLeft] = useState<number | null>(null);
  const [restPaused, setRestPaused] = useState(false);
  const [pausedModal, setPausedModal] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentExercise = workout.exercises[exerciseIdx];
  const totalExercises = workout.exercises.length;

  useEffect(() => {
    if (restSecondsLeft === null || restPaused || restSecondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setRestSecondsLeft((prev) => {
        if (prev === null || prev <= 1) return null;
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restSecondsLeft, restPaused]);

  if (finished) {
    const totalSetsDone = Object.values(completedSets)
      .flat()
      .filter(Boolean).length;

    return (
      <div className="flex min-h-dvh items-center justify-center bg-pure-white px-5">
        <SuccessState
          headline="Workout complete."
          message="You showed up for yourself today."
          stats={[
            { label: "Duration", value: `${workout.durationMinutes}m` },
            { label: "Exercises", value: `${totalExercises}` },
            {
              label: "Sets logged",
              value: `${Math.max(totalSetsDone, totalExercises)}`,
            },
          ]}
          primaryHref="/app/training"
          primaryLabel="Back to Training"
          secondaryHref="/app/progress"
          secondaryLabel="View Progress"
        />
      </div>
    );
  }

  if (!currentExercise) return null;

  const setsState = completedSets[currentExercise.id] ?? [];

  const toggleSet = (setIndex: number) => {
    setCompletedSets((prev) => {
      const next = [...(prev[currentExercise.id] ?? [])];
      const becomingDone = !next[setIndex];
      next[setIndex] = becomingDone;
      if (becomingDone) {
        setRestSecondsLeft(currentExercise.restSeconds);
        setRestPaused(false);
      }
      return { ...prev, [currentExercise.id]: next };
    });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-pure-white text-deep-charcoal">
      {/* Minimal Distraction-Free Top Bar */}
      <header className="sticky top-0 z-30 border-b border-neutral-border bg-pure-white/95 px-5 py-3.5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[780px] items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setPausedModal(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-border px-3.5 text-[13px] font-semibold text-deep-charcoal hover:bg-soft-mist"
          >
            <Pause className="h-3.5 w-3.5" />
            Pause
          </button>

          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-burgundy tabular-nums">
              Exercise {exerciseIdx + 1} of {totalExercises}
            </p>
            <p className="text-[13.5px] font-semibold text-deep-charcoal">
              {workout.title}
            </p>
          </div>

          <Link
            href={`/app/training/workouts/${workout.id}`}
            aria-label="Exit workout player"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-sage hover:bg-soft-mist hover:text-deep-charcoal"
          >
            <X className="h-5 w-5" />
          </Link>
        </div>

        {/* Thin Progress Bar */}
        <div className="mx-auto mt-3 h-1 max-w-[780px] overflow-hidden rounded-full bg-soft-mist">
          <div
            className="h-full bg-burgundy transition-all duration-300"
            style={{
              width: `${Math.round(((exerciseIdx + 1) / totalExercises) * 100)}%`,
            }}
          />
        </div>
      </header>

      {/* Main Exercise Content */}
      <main className="mx-auto flex w-full max-w-[780px] flex-1 flex-col gap-6 px-5 py-6">
        {/* Exercise Demo Visual — Stylized Figure or Walkthrough Video */}
        <div className="flex flex-col gap-2.5">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-pale-sage">
            {showVideo && videoUrl ? (
              <video
                src={videoUrl}
                poster={currentExercise.image}
                controls
                playsInline
                autoPlay
                className="h-full w-full object-cover"
              />
            ) : (
              <Image
                src={currentExercise.image}
                alt={currentExercise.name}
                fill
                priority
                sizes="(max-width: 780px) 100vw, 780px"
                className="object-cover"
              />
            )}
          </div>
          {videoUrl && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowVideo((v) => !v)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-border bg-pure-white px-3.5 text-[12.5px] font-semibold text-deep-charcoal hover:bg-soft-mist"
              >
                <Play className="h-3.5 w-3.5 text-burgundy" />
                {showVideo ? "Show Figure Guide" : "Watch Video Walkthrough"}
              </button>
            </div>
          )}
        </div>

        {/* Exercise Title & Sets/Reps */}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-serif text-[32px] font-medium leading-tight text-deep-charcoal sm:text-[36px]">
            {currentExercise.name}
          </h1>
          <span className="text-[15px] font-semibold tabular-nums text-burgundy">
            {currentExercise.sets} sets &times; {currentExercise.reps}
          </span>
        </div>

        {/* Coaching Note */}
        <div className="rounded-xl bg-pale-sage p-4 text-[14px] leading-relaxed text-deep-charcoal">
          <span className="block text-[11px] font-semibold uppercase tracking-[1.3px] text-dark-forest">
            Coaching Cue
          </span>
          <p className="mt-1">{currentExercise.coachingNote}</p>
        </div>

        {/* Interactive Rest Timer Banner */}
        {restSecondsLeft !== null && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-burgundy/25 bg-burgundy-tint p-5">
            <div className="flex items-center gap-3">
              <Timer className="h-5 w-5 text-burgundy" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[1.3px] text-burgundy">
                  Rest Timer
                </p>
                <p className="text-[28px] font-semibold leading-none tabular-nums text-deep-charcoal">
                  0:{String(restSecondsLeft).padStart(2, "0")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRestPaused((p) => !p)}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-pure-white px-3.5 text-[13px] font-semibold text-deep-charcoal"
              >
                {restPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" /> Resume
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Pause
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setRestSecondsLeft((s) => (s ?? 0) + 15)}
                className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-lg bg-pure-white px-3 text-[13px] font-semibold tabular-nums text-deep-charcoal"
              >
                <Plus className="h-3.5 w-3.5" /> 15s
              </button>
              <button
                type="button"
                onClick={() => setRestSecondsLeft(null)}
                className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-lg bg-burgundy px-3.5 text-[13px] font-semibold text-pure-white"
              >
                <SkipForward className="h-3.5 w-3.5" /> Skip
              </button>
            </div>
          </div>
        )}

        {/* Set Completion Checklist */}
        <div className="flex flex-col gap-2.5">
          <p className="text-[12px] font-semibold uppercase tracking-[1.4px] text-muted-sage">
            Mark Sets Complete
          </p>
          {setsState.map((done, i) => (
            <button
              key={i}
              type="button"
              onClick={() => toggleSet(i)}
              className={`flex min-h-[52px] w-full cursor-pointer items-center justify-between rounded-xl border px-4 transition-colors ${
                done
                  ? "border-soft-sage bg-pale-sage text-dark-forest"
                  : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
              }`}
            >
              <span className="text-[14.5px] font-semibold tabular-nums">
                Set {i + 1} &middot; {currentExercise.reps}
              </span>
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full ${
                  done
                    ? "bg-dark-forest text-pure-white"
                    : "border border-soft-sage bg-pure-white text-transparent"
                }`}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            </button>
          ))}
        </div>

        {/* Bottom Prev / Next / Finish Controls */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-neutral-border pt-6">
          <button
            type="button"
            disabled={exerciseIdx === 0}
            onClick={() => {
              setRestSecondsLeft(null);
              setExerciseIdx((i) => Math.max(0, i - 1));
            }}
            className="inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-border px-5 text-[14px] font-semibold text-deep-charcoal hover:bg-soft-mist disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {exerciseIdx < totalExercises - 1 ? (
            <button
              type="button"
              onClick={() => {
                setRestSecondsLeft(null);
                setExerciseIdx((i) => i + 1);
              }}
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-burgundy px-7 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover"
            >
              Next Exercise
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={completing}
              onClick={async () => {
                setCompleting(true);
                if (dbWorkoutId) {
                  await fetch("/api/training/complete", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ workoutId: dbWorkoutId }),
                  }).catch(() => {});
                }
                setCompleting(false);
                setFinished(true);
              }}
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-burgundy px-7 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
            >
              {completing ? "Saving..." : "Complete Workout"}
              <Check className="h-4 w-4" />
            </button>
          )}
        </div>
      </main>

      {/* Pause Workout Dialog */}
      {pausedModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-deep-charcoal/40 p-0 sm:items-center sm:p-5"
        >
          <div className="w-full max-w-[400px] rounded-t-2xl border border-neutral-border bg-pure-white p-6 sm:rounded-2xl">
            <h2 className="font-serif text-[26px] font-medium text-deep-charcoal">
              Workout paused
            </h2>
            <p className="mt-1.5 text-[14px] text-muted-sage">
              Take a breather—your logged sets stay saved right where you left
              off.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPausedModal(false)}
                className="h-12 w-full cursor-pointer rounded-xl bg-burgundy text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover"
              >
                Resume Workout
              </button>
              <Link
                href="/app/training"
                className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-neutral-border text-[14px] font-semibold text-deep-charcoal hover:bg-soft-mist"
              >
                End &amp; Return to Training
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
