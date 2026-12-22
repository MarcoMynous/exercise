"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Film,
  Moon,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { StoredExercise } from "@atelier/db";
import type { AdminProgramDTO } from "./AdminTrainingManager";

export interface BuilderWorkoutDTO {
  id: string;
  programId: string;
  programTitle: string;
  weekNumber: number;
  dayNumber: number;
  title: string;
  durationMinutes: number;
  difficulty: string;
  equipment: string;
  isRestDay: boolean;
  description: string;
  videoUrl: string;
  figureImage: string;
  exercises: StoredExercise[];
}

export interface BuilderMediaOption {
  id: string;
  title: string;
  assetType: "video" | "image";
  url: string;
}

interface ProgramBuilderModalProps {
  program: AdminProgramDTO;
  workouts: BuilderWorkoutDTO[];
  mediaOptions: BuilderMediaOption[];
  onClose: () => void;
}

export function ProgramBuilderModal({
  program,
  workouts,
  mediaOptions,
  onClose,
}: ProgramBuilderModalProps) {
  const router = useRouter();
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [editingWorkout, setEditingWorkout] = useState<BuilderWorkoutDTO | null>(
    null
  );
  const [isNewDay, setIsNewDay] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const videoOptions = useMemo(
    () => mediaOptions.filter((m) => m.assetType === "video"),
    [mediaOptions]
  );
  const imageOptions = useMemo(
    () => mediaOptions.filter((m) => m.assetType === "image"),
    [mediaOptions]
  );

  const weekWorkouts = useMemo(
    () =>
      workouts
        .filter((w) => w.programId === program.id && w.weekNumber === selectedWeek)
        .sort((a, b) => a.dayNumber - b.dayNumber),
    [workouts, program.id, selectedWeek]
  );

  const openNewDay = () => {
    const usedDays = new Set(weekWorkouts.map((w) => w.dayNumber));
    let nextDay = 1;
    while (usedDays.has(nextDay) && nextDay < 7) nextDay++;

    setIsNewDay(true);
    setEditingWorkout({
      id: "",
      programId: program.id,
      programTitle: program.title,
      weekNumber: selectedWeek,
      dayNumber: nextDay,
      title: `Week ${selectedWeek} · Day ${nextDay} Strength`,
      durationMinutes: 30,
      difficulty: "All Levels",
      equipment: "Dumbbells, mat",
      isRestDay: false,
      description: "Focused strength and conditioning session.",
      videoUrl: program.introVideoUrl,
      figureImage: "/images/training/figure-fullbody.jpg",
      exercises: [
        {
          id: `ex-${Date.now()}`,
          name: "Tempo Goblet Squat",
          sets: 3,
          reps: "12",
          restSeconds: 60,
          coachingNote: "Controlled lowering phase, drive through heels.",
          image: "/images/training/figure-lower.jpg",
        },
      ],
    });
    setNotice(null);
  };

  const addExercise = () => {
    if (!editingWorkout) return;
    setEditingWorkout({
      ...editingWorkout,
      exercises: [
        ...editingWorkout.exercises,
        {
          id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: "New Exercise",
          sets: 3,
          reps: "12",
          restSeconds: 60,
          coachingNote: "",
          image: "/images/training/figure-fullbody.jpg",
        },
      ],
    });
  };

  const updateExercise = (idx: number, patch: Partial<StoredExercise>) => {
    if (!editingWorkout) return;
    const next = [...editingWorkout.exercises];
    next[idx] = { ...next[idx], ...patch };
    setEditingWorkout({ ...editingWorkout, exercises: next });
  };

  const moveExercise = (idx: number, dir: -1 | 1) => {
    if (!editingWorkout) return;
    const target = idx + dir;
    if (target < 0 || target >= editingWorkout.exercises.length) return;
    const next = [...editingWorkout.exercises];
    [next[idx], next[target]] = [next[target], next[idx]];
    setEditingWorkout({ ...editingWorkout, exercises: next });
  };

  const removeExercise = (idx: number) => {
    if (!editingWorkout) return;
    setEditingWorkout({
      ...editingWorkout,
      exercises: editingWorkout.exercises.filter((_, i) => i !== idx),
    });
  };

  const handleSaveWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorkout) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/workouts", {
        method: isNewDay ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isNewDay
            ? {
                programId: editingWorkout.programId,
                weekNumber: editingWorkout.weekNumber,
                dayNumber: editingWorkout.dayNumber,
                title: editingWorkout.title,
                durationMinutes: Number(editingWorkout.durationMinutes),
                difficulty: editingWorkout.difficulty,
                equipment: editingWorkout.equipment,
                isRestDay: editingWorkout.isRestDay,
                description: editingWorkout.description,
                videoUrl: editingWorkout.videoUrl,
                figureImage: editingWorkout.figureImage,
                exercises: editingWorkout.exercises,
              }
            : {
                id: editingWorkout.id,
                title: editingWorkout.title,
                durationMinutes: Number(editingWorkout.durationMinutes),
                difficulty: editingWorkout.difficulty,
                equipment: editingWorkout.equipment,
                isRestDay: editingWorkout.isRestDay,
                description: editingWorkout.description,
                videoUrl: editingWorkout.videoUrl,
                figureImage: editingWorkout.figureImage,
                exercises: editingWorkout.exercises,
              }
        ),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not save workout.");
      }
      setNotice("Saved live to Neon — members see this update immediately.");
      setEditingWorkout(null);
      setIsNewDay(false);
      router.refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not save workout.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    await fetch(`/api/admin/workouts?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setEditingWorkout(null);
    router.refresh();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/45 p-3 backdrop-blur-[2px] sm:p-5"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-pure-white shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-neutral-border px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-burgundy">
              PROGRAM &amp; WORKOUT BUILDER
            </p>
            <h2 className="text-[20px] font-semibold text-deep-charcoal">
              {program.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close builder"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted-sage hover:bg-soft-mist hover:text-deep-charcoal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Week Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {Array.from(
                { length: program.durationWeeks },
                (_, i) => i + 1
              ).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => {
                    setSelectedWeek(w);
                    setEditingWorkout(null);
                  }}
                  className={`h-9 min-w-[48px] shrink-0 cursor-pointer rounded-lg px-3 text-[13px] font-semibold tabular-nums ${
                    selectedWeek === w
                      ? "bg-burgundy text-pure-white"
                      : "border border-neutral-border bg-pure-white text-muted-sage hover:bg-soft-mist"
                  }`}
                >
                  W{w}
                </button>
              ))}
            </div>

            {!editingWorkout && weekWorkouts.length < 7 && (
              <button
                type="button"
                onClick={openNewDay}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[9px] bg-burgundy px-3.5 text-[12.5px] font-semibold text-pure-white hover:bg-burgundy-hover"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Day to Week {selectedWeek}
              </button>
            )}
          </div>

          {notice && (
            <p className="mt-4 rounded-xl bg-pale-sage px-4 py-2.5 text-[13px] font-medium text-dark-forest">
              {notice}
            </p>
          )}

          {/* Either Week Day List OR Workout Editor */}
          {!editingWorkout ? (
            <div className="mt-5 divide-y divide-neutral-border rounded-xl border border-neutral-border bg-pure-white">
              {weekWorkouts.length === 0 ? (
                <p className="p-8 text-center text-[14px] text-muted-sage">
                  No workouts configured for Week {selectedWeek} yet. Click{" "}
                  <strong>Add Day</strong> above to start building.
                </p>
              ) : (
                weekWorkouts.map((w) => (
                  <div
                    key={w.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-soft-mist px-2 py-0.5 text-[11px] font-semibold uppercase text-muted-sage tabular-nums">
                          Day {w.dayNumber}
                        </span>
                        {w.isRestDay && (
                          <span className="inline-flex items-center gap-1 text-[12px] text-muted-sage">
                            <Moon className="h-3.5 w-3.5" /> Rest Day
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[15px] font-semibold text-deep-charcoal">
                        {w.title}
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-muted-sage">
                        {w.isRestDay
                          ? w.description
                          : `${w.durationMinutes} min · ${w.exercises.length} exercises · Video: ${w.videoUrl}`}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsNewDay(false);
                        setEditingWorkout(w);
                      }}
                      className="h-9 cursor-pointer rounded-[9px] border border-neutral-border px-4 text-[13px] font-semibold text-burgundy hover:bg-soft-mist"
                    >
                      Edit workout →
                    </button>
                  </div>
                ))
              )}
            </div>
          ) : (
            <form
              onSubmit={handleSaveWorkout}
              className="mt-5 flex flex-col gap-5 rounded-xl border border-neutral-border bg-soft-mist/40 p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-semibold text-deep-charcoal">
                  Week {editingWorkout.weekNumber} · Day{" "}
                  {editingWorkout.dayNumber}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingWorkout(null)}
                  className="cursor-pointer text-[13px] font-semibold text-muted-sage hover:text-deep-charcoal"
                >
                  ← Back to Week {selectedWeek}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-[12.5px] font-semibold">
                    Workout title
                  </span>
                  <input
                    type="text"
                    required
                    value={editingWorkout.title}
                    onChange={(e) =>
                      setEditingWorkout({
                        ...editingWorkout,
                        title: e.target.value,
                      })
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[14px]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12.5px] font-semibold">
                    Duration (min)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={180}
                    disabled={editingWorkout.isRestDay}
                    value={editingWorkout.durationMinutes}
                    onChange={(e) =>
                      setEditingWorkout({
                        ...editingWorkout,
                        durationMinutes: Number(e.target.value),
                      })
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[14px] tabular-nums"
                  />
                </label>
              </div>

              {/* R2 Media Video Picker + Figure Picker */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold">
                    <Film className="h-3.5 w-3.5 text-burgundy" />
                    Walkthrough Video (from R2 Media Library)
                  </span>
                  <select
                    value={editingWorkout.videoUrl}
                    onChange={(e) =>
                      setEditingWorkout({
                        ...editingWorkout,
                        videoUrl: e.target.value,
                      })
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[13px]"
                  >
                    {videoOptions.map((v) => (
                      <option key={v.id} value={v.url}>
                        {v.title}
                      </option>
                    ))}
                    {!videoOptions.some(
                      (v) => v.url === editingWorkout.videoUrl
                    ) && (
                      <option value={editingWorkout.videoUrl}>
                        Current: {editingWorkout.videoUrl}
                      </option>
                    )}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12.5px] font-semibold">
                    Cover Figure / Image
                  </span>
                  <select
                    value={editingWorkout.figureImage}
                    onChange={(e) =>
                      setEditingWorkout({
                        ...editingWorkout,
                        figureImage: e.target.value,
                      })
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[13px]"
                  >
                    {imageOptions.map((img) => (
                      <option key={img.id} value={img.url}>
                        {img.title}
                      </option>
                    ))}
                    {!imageOptions.some(
                      (img) => img.url === editingWorkout.figureImage
                    ) && (
                      <option value={editingWorkout.figureImage}>
                        Current: {editingWorkout.figureImage}
                      </option>
                    )}
                  </select>
                </label>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-[13.5px] font-medium">
                <input
                  type="checkbox"
                  checked={editingWorkout.isRestDay}
                  onChange={(e) =>
                    setEditingWorkout({
                      ...editingWorkout,
                      isRestDay: e.target.checked,
                    })
                  }
                />
                Mark as Rest &amp; Recovery day
              </label>

              {/* Exercises Editor */}
              {!editingWorkout.isRestDay && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[13.5px] font-semibold text-deep-charcoal">
                      Exercises ({editingWorkout.exercises.length})
                    </span>
                    <button
                      type="button"
                      onClick={addExercise}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-pale-sage px-3 text-[12px] font-semibold text-dark-forest"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Exercise
                    </button>
                  </div>

                  {editingWorkout.exercises.map((ex, idx) => (
                    <div
                      key={ex.id}
                      className="flex flex-col gap-2.5 rounded-xl border border-neutral-border bg-pure-white p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11.5px] font-semibold uppercase text-muted-sage">
                          Exercise {idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveExercise(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move up"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-neutral-border text-muted-sage hover:text-deep-charcoal disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveExercise(idx, 1)}
                            disabled={idx === editingWorkout.exercises.length - 1}
                            aria-label="Move down"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-neutral-border text-muted-sage hover:text-deep-charcoal disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeExercise(idx)}
                            aria-label="Remove exercise"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-neutral-border text-muted-sage hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                        <input
                          type="text"
                          required
                          value={ex.name}
                          onChange={(e) =>
                            updateExercise(idx, { name: e.target.value })
                          }
                          placeholder="Exercise name"
                          className="h-9 rounded-lg border border-neutral-border px-3 text-[13.5px] sm:col-span-2"
                        />
                        <input
                          type="number"
                          min={1}
                          value={ex.sets}
                          onChange={(e) =>
                            updateExercise(idx, { sets: Number(e.target.value) })
                          }
                          placeholder="Sets"
                          className="h-9 rounded-lg border border-neutral-border px-3 text-[13.5px] tabular-nums"
                        />
                        <input
                          type="text"
                          value={ex.reps}
                          onChange={(e) =>
                            updateExercise(idx, { reps: e.target.value })
                          }
                          placeholder="Reps (e.g. 12)"
                          className="h-9 rounded-lg border border-neutral-border px-3 text-[13.5px]"
                        />
                      </div>

                      <input
                        type="text"
                        value={ex.coachingNote}
                        onChange={(e) =>
                          updateExercise(idx, { coachingNote: e.target.value })
                        }
                        placeholder="Coaching cue (optional)"
                        className="h-9 rounded-lg border border-neutral-border px-3 text-[13px] text-muted-sage"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-border pt-4">
                {!isNewDay && editingWorkout.id ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteWorkout(editingWorkout.id)}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-danger hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete day
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingWorkout(null)}
                    className="h-10 cursor-pointer rounded-[9px] border border-neutral-border bg-pure-white px-4 text-[13px] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : "Save Workout"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
