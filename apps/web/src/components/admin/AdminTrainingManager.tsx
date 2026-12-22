"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Film, Layers, Plus, Settings2, Users, X } from "lucide-react";
import {
  ProgramBuilderModal,
  type BuilderMediaOption,
  type BuilderWorkoutDTO,
} from "./ProgramBuilderModal";

export interface AdminProgramDTO {
  id: string;
  slug: string;
  title: string;
  category: string;
  durationLabel: string;
  durationWeeks: number;
  priceNgn: number;
  isFree: boolean;
  isTestUnlocked: boolean;
  description: string;
  introVideoUrl: string;
  coverImage: string;
  enrolledCount: number;
  workoutCount: number;
}

export function AdminTrainingManager({
  programs,
  workouts,
  mediaOptions,
}: {
  programs: AdminProgramDTO[];
  workouts: BuilderWorkoutDTO[];
  mediaOptions: BuilderMediaOption[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<
    "programs" | "cohorts" | "coaching" | "workouts" | "exercises"
  >("programs");

  const [editing, setEditing] = useState<AdminProgramDTO | null>(null);
  const [buildingProgram, setBuildingProgram] =
    useState<AdminProgramDTO | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);

  // Create form state
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<"dream_body" | "personal_coaching">("dream_body");
  const [newDurationLabel, setNewDurationLabel] = useState("4 Weeks");
  const [newDurationWeeks, setNewDurationWeeks] = useState(4);
  const [newPrice, setNewPrice] = useState(30000);
  const [newIsFree, setNewIsFree] = useState(false);
  const [newDesc, setNewDesc] = useState("");
  const [newVideoUrl, setNewVideoUrl] = useState("/videos/training/8-week-dream-body.mp4");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/programs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
          durationLabel: newDurationLabel,
          durationWeeks: Number(newDurationWeeks),
          priceNgn: newIsFree ? 0 : Number(newPrice),
          isFree: newIsFree,
          isTestUnlocked: true,
          description: newDesc,
          introVideoUrl: newVideoUrl,
        }),
      });
      if (res.ok) {
        setShowCreate(false);
        setNewTitle("");
        setNewDesc("");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/programs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          title: editing.title,
          priceNgn: editing.isFree ? 0 : Number(editing.priceNgn),
          isFree: editing.isFree,
          isTestUnlocked: editing.isTestUnlocked,
          introVideoUrl: editing.introVideoUrl,
          description: editing.description,
        }),
      });
      if (res.ok) {
        setEditing(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const exerciseLibrary = [
    { name: "Tempo Goblet Squat", muscle: "Quads & Glutes", equipment: "Dumbbell", figure: "/images/training/figure-lower.jpg" },
    { name: "Dumbbell Romanian Deadlift", muscle: "Hamstrings & Glutes", equipment: "Dumbbells", figure: "/images/training/figure-lower.jpg" },
    { name: "Standing Overhead Press", muscle: "Shoulders & Core", equipment: "Dumbbells", figure: "/images/training/figure-fullbody.jpg" },
    { name: "Single-Arm Bent-Over Row", muscle: "Upper Back", equipment: "Dumbbell", figure: "/images/training/figure-fullbody.jpg" },
    { name: "Dead Bug Hold & Reach", muscle: "Deep Core", equipment: "Mat", figure: "/images/training/figure-core.jpg" },
    { name: "Elevated Glute Bridge", muscle: "Glutes", equipment: "Mat", figure: "/images/training/figure-core.jpg" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
            Training
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-sage">
            Manage Dream Body programs, intro videos, pricing, cohorts, and
            coaching tracks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover"
        >
          <Plus className="h-4 w-4" />
          Create program
        </button>
      </div>

      {/* 5 Internal Tabs */}
      <div className="flex items-center gap-6 overflow-x-auto border-b border-neutral-border">
        {(
          [
            { id: "programs", label: "Programs" },
            { id: "cohorts", label: "Cohorts" },
            { id: "coaching", label: "Personal Coaching" },
            { id: "workouts", label: "Workout Library" },
            { id: "exercises", label: "Exercises" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`relative shrink-0 cursor-pointer pb-3 text-[13.5px] font-semibold ${
              tab === t.id
                ? "text-burgundy"
                : "text-muted-sage hover:text-deep-charcoal"
            }`}
          >
            {t.label}
            {tab === t.id && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-burgundy" />
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: PROGRAMS */}
      {tab === "programs" && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {programs.map((prog) => (
            <div
              key={prog.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-border bg-pure-white"
            >
              <div>
                <div className="relative h-44 w-full bg-pale-sage">
                  <Image
                    src={prog.coverImage}
                    alt={prog.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 520px"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-pure-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-dark-forest">
                    <Check className="h-3 w-3" /> Published
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11.5px] font-semibold uppercase tracking-[1.2px] text-burgundy">
                      {prog.category === "personal_coaching"
                        ? "Personal Coaching"
                        : "Dream Body Program"}{" "}
                      · {prog.durationLabel}
                    </span>
                    <span className="text-[14px] font-semibold tabular-nums text-deep-charcoal">
                      {prog.isFree
                        ? "Free"
                        : `₦${prog.priceNgn.toLocaleString("en-NG")}`}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-[19px] font-semibold text-deep-charcoal">
                    {prog.title}
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-sage">
                    {prog.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-[12px] text-muted-sage">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {prog.enrolledCount}{" "}
                      enrolled
                    </span>
                    <span>·</span>
                    <span>{prog.workoutCount} workouts</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Film className="h-3.5 w-3.5 text-burgundy" />
                      {prog.isTestUnlocked ? "Test unlocked" : "Paywall active"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-neutral-border px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setBuildingProgram(prog)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-pale-sage px-3 py-1.5 text-[12.5px] font-semibold text-dark-forest hover:opacity-90"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Workout Builder
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(prog)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-burgundy hover:underline"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  Settings →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: COHORTS */}
      {tab === "cohorts" && (
        <div className="rounded-xl border border-neutral-border bg-pure-white p-6">
          <h2 className="text-[16px] font-semibold text-deep-charcoal">
            Active &amp; Upcoming Dream Body Cohorts
          </h2>
          <div className="mt-4 divide-y divide-neutral-border">
            {programs
              .filter((p) => p.category === "dream_body")
              .map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4 text-[14px]"
                >
                  <div>
                    <p className="font-semibold text-deep-charcoal">{p.title}</p>
                    <p className="text-[12.5px] text-muted-sage">
                      {p.durationLabel} · {p.enrolledCount} enrolled ·{" "}
                      {p.isFree ? "Free open entry" : `₦${p.priceNgn.toLocaleString("en-NG")}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditing(p)}
                    className="cursor-pointer rounded-[8px] border border-neutral-border px-3.5 py-1.5 text-[12.5px] font-semibold text-deep-charcoal hover:bg-soft-mist"
                  >
                    Configure cohort
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 3: PERSONAL COACHING */}
      {tab === "coaching" && (
        <div className="rounded-xl border border-neutral-border bg-pale-sage p-6">
          <h2 className="text-[18px] font-semibold text-deep-charcoal">
            1-on-1 Personal Coaching Workspace
          </h2>
          <p className="mt-1.5 max-w-2xl text-[14px] text-deep-charcoal/80">
            Manage personalized client training plans, upload custom coaching
            walkthrough videos, and review weekly check-ins directly from the
            Check-ins and Members tabs.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {programs
              .filter((p) => p.category === "personal_coaching")
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setEditing(p)}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[9px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white"
                >
                  Edit {p.title} (₦{p.priceNgn.toLocaleString("en-NG")})
                </button>
              ))}
          </div>
        </div>
      )}

      {/* TAB 4: WORKOUT LIBRARY */}
      {tab === "workouts" && (
        <div className="overflow-hidden rounded-xl border border-neutral-border bg-pure-white">
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-neutral-border bg-soft-mist/70 text-[11.5px] font-semibold uppercase tracking-[1px] text-muted-sage">
              <tr>
                <th className="px-4 py-3">Workout</th>
                <th className="px-4 py-3">Program</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-border">
              {workouts
                .filter((w) => !w.isRestDay)
                .slice(0, 20)
                .map((w) => (
                  <tr key={w.id} className="hover:bg-soft-mist/40">
                    <td className="px-4 py-3 font-semibold text-deep-charcoal">
                      {w.title}
                    </td>
                    <td className="px-4 py-3 text-muted-sage">
                      {w.programTitle}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-muted-sage">
                      W{w.weekNumber} · Day {w.dayNumber}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-deep-charcoal">
                      {w.durationMinutes} min ({w.exercises.length} exercises)
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 5: EXERCISE LIBRARY */}
      {tab === "exercises" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exerciseLibrary.map((ex) => (
            <div
              key={ex.name}
              className="overflow-hidden rounded-xl border border-neutral-border bg-pure-white"
            >
              <div className="relative h-36 w-full bg-pale-sage">
                <Image
                  src={ex.figure}
                  alt={ex.name}
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
              <div className="p-4">
                <h3 className="text-[15px] font-semibold text-deep-charcoal">
                  {ex.name}
                </h3>
                <p className="mt-0.5 text-[12.5px] text-muted-sage">
                  {ex.muscle} · {ex.equipment}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Program & Workout Builder Modal */}
      {buildingProgram && (
        <ProgramBuilderModal
          program={buildingProgram}
          workouts={workouts}
          mediaOptions={mediaOptions}
          onClose={() => setBuildingProgram(null)}
        />
      )}

      {/* Edit Program Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl bg-pure-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h2 className="text-[18px] font-semibold text-deep-charcoal">
                Manage Program
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Program title</span>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">Price (₦ NGN)</span>
                  <input
                    type="number"
                    min={0}
                    disabled={editing.isFree}
                    value={editing.isFree ? 0 : editing.priceNgn}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        priceNgn: Number(e.target.value),
                      })
                    }
                    className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px] disabled:bg-soft-mist"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">
                    Intro Video URL
                  </span>
                  <input
                    type="text"
                    required
                    value={editing.introVideoUrl}
                    onChange={(e) =>
                      setEditing({ ...editing, introVideoUrl: e.target.value })
                    }
                    className="h-10 rounded-[9px] border border-neutral-border px-3 text-[13px]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Description</span>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="rounded-[9px] border border-neutral-border p-3 text-[13.5px]"
                />
              </label>

              <div className="flex flex-wrap gap-5 pt-1 text-[13.5px]">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.isFree}
                    onChange={(e) =>
                      setEditing({ ...editing, isFree: e.target.checked })
                    }
                  />
                  Free program
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.isTestUnlocked}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        isTestUnlocked: e.target.checked,
                      })
                    }
                  />
                  Unlocked for testing (bypass Paystack)
                </label>
              </div>

              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-10 rounded-[9px] border border-neutral-border px-4 text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Program Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl bg-pure-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h2 className="text-[18px] font-semibold text-deep-charcoal">
                Create Training Program
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 flex flex-col gap-3.5">
              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Program name</span>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Summer Sculpt 6-Week Program"
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">Category</span>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(
                        e.target.value as "dream_body" | "personal_coaching"
                      )
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[13.5px]"
                  >
                    <option value="dream_body">Dream Body Program</option>
                    <option value="personal_coaching">Personal Coaching</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">Duration label</span>
                  <input
                    type="text"
                    required
                    value={newDurationLabel}
                    onChange={(e) => setNewDurationLabel(e.target.value)}
                    className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">Weeks</span>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={newDurationWeeks}
                    onChange={(e) => setNewDurationWeeks(Number(e.target.value))}
                    className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">Price (₦ NGN)</span>
                  <input
                    type="number"
                    min={0}
                    disabled={newIsFree}
                    value={newIsFree ? 0 : newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Intro Video URL</span>
                <input
                  type="text"
                  required
                  value={newVideoUrl}
                  onChange={(e) => setNewVideoUrl(e.target.value)}
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[13px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Description</span>
                <textarea
                  rows={2}
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="rounded-[9px] border border-neutral-border p-3 text-[13.5px]"
                />
              </label>

              <label className="flex cursor-pointer items-center gap-2 text-[13.5px]">
                <input
                  type="checkbox"
                  checked={newIsFree}
                  onChange={(e) => setNewIsFree(e.target.checked)}
                />
                Make this program free
              </label>

              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="h-10 rounded-[9px] border border-neutral-border px-4 text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white"
                >
                  {saving ? "Creating..." : "Publish Program"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
