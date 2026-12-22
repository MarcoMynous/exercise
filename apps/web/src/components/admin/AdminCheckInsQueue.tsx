"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CheckCircle2, Clock, X } from "lucide-react";

export interface CheckInItemDTO {
  id: string;
  userId: string;
  memberName: string;
  memberEmail: string;
  weekNumber: number;
  weightKg: string | null;
  waistCm: string | null;
  notes: string | null;
  recordedAt: string;
  review: {
    feedback: string;
    nextSteps: string;
    status: string;
    reviewedAt: string;
  } | null;
}

export function AdminCheckInsQueue({ items }: { items: CheckInItemDTO[] }) {
  const router = useRouter();
  const [queue, setQueue] = useState<"awaiting" | "reviewed" | "all">(
    "awaiting"
  );
  const [selected, setSelected] = useState<CheckInItemDTO | null>(null);
  const [feedback, setFeedback] = useState("");
  const [nextSteps, setNextSteps] = useState("");
  const [saving, setSaving] = useState(false);

  const awaitingCount = items.filter((i) => !i.review).length;
  const reviewedCount = items.filter((i) => Boolean(i.review)).length;

  const filtered = useMemo(() => {
    if (queue === "awaiting") return items.filter((i) => !i.review);
    if (queue === "reviewed") return items.filter((i) => Boolean(i.review));
    return items;
  }, [items, queue]);

  const openReview = (item: CheckInItemDTO) => {
    setSelected(item);
    setFeedback(item.review?.feedback ?? "");
    setNextSteps(item.review?.nextSteps ?? "");
  };

  const handlePublish = async (status: "published" | "draft") => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/check-ins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metricId: selected.id,
          feedback,
          nextSteps,
          status,
        }),
      });
      if (res.ok) {
        setSelected(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
          Check-ins
        </h1>
        <p className="mt-0.5 text-[14px] text-muted-sage">
          Stay connected to your coaching clients and publish weekly feedback.
        </p>
      </div>

      {/* Queue Selector Cards */}
      <div className="grid grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setQueue("awaiting")}
          className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
            queue === "awaiting"
              ? "border-burgundy bg-burgundy-tint/60"
              : "border-neutral-border bg-pure-white hover:bg-soft-mist"
          }`}
        >
          <p className="text-[12px] font-semibold text-burgundy">
            Awaiting review
          </p>
          <p className="mt-1 text-[26px] font-semibold tabular-nums text-deep-charcoal">
            {awaitingCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setQueue("reviewed")}
          className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
            queue === "reviewed"
              ? "border-dark-forest bg-pale-sage"
              : "border-neutral-border bg-pure-white hover:bg-soft-mist"
          }`}
        >
          <p className="text-[12px] font-semibold text-dark-forest">Reviewed</p>
          <p className="mt-1 text-[26px] font-semibold tabular-nums text-deep-charcoal">
            {reviewedCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setQueue("all")}
          className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
            queue === "all"
              ? "border-deep-charcoal bg-soft-mist"
              : "border-neutral-border bg-pure-white hover:bg-soft-mist"
          }`}
        >
          <p className="text-[12px] font-semibold text-muted-sage">
            All submissions
          </p>
          <p className="mt-1 text-[26px] font-semibold tabular-nums text-deep-charcoal">
            {items.length}
          </p>
        </button>
      </div>

      {/* Submission List */}
      <div className="divide-y divide-neutral-border rounded-xl border border-neutral-border bg-pure-white">
        {filtered.length === 0 ? (
          <p className="px-6 py-10 text-center text-[14px] text-muted-sage">
            No check-ins in this queue right now.
          </p>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
            >
              <div className="min-w-0 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[14.5px] font-semibold text-deep-charcoal">
                    {item.memberName}
                  </p>
                  <span className="rounded-full bg-soft-mist px-2.5 py-0.5 text-[11.5px] font-semibold text-muted-sage">
                    Week {item.weekNumber}
                  </span>
                  {item.review ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-dark-forest">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Reviewed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-burgundy">
                      <Clock className="h-3.5 w-3.5" /> Needs review
                    </span>
                  )}
                </div>
                {item.notes && (
                  <p className="mt-1 line-clamp-2 text-[13px] text-muted-sage">
                    {item.notes}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => openReview(item)}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-[9px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover"
              >
                {item.review ? "Edit feedback" : "Review submission"}
              </button>
            </div>
          ))
        )}
      </div>

      {/* Review Drawer Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]">
          <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-pure-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <div>
                <h2 className="text-[18px] font-semibold text-deep-charcoal">
                  {selected.memberName} · Week {selected.weekNumber}
                </h2>
                <p className="text-[12.5px] text-muted-sage">
                  {selected.memberEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-soft-mist p-4 text-[13.5px] text-deep-charcoal">
              <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
                MEMBER SUBMISSION
              </p>
              <p className="mt-1.5 leading-relaxed">
                {selected.notes || "No written reflection notes."}
              </p>
              {(selected.weightKg || selected.waistCm) && (
                <div className="mt-3 flex gap-3 text-[12.5px] font-semibold tabular-nums">
                  {selected.weightKg && <span>Weight: {selected.weightKg} kg</span>}
                  {selected.waistCm && <span>Waist: {selected.waistCm} cm</span>}
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Coach feedback</span>
                <textarea
                  rows={4}
                  required
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Share encouraging, actionable coaching feedback..."
                  className="rounded-[10px] border border-neutral-border p-3 text-[14px] focus:border-burgundy focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">
                  Recommended next steps (optional)
                </span>
                <input
                  type="text"
                  value={nextSteps}
                  onChange={(e) => setNextSteps(e.target.value)}
                  placeholder="e.g. Increase goblet squat weight slightly on Day 2"
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handlePublish("draft")}
                  className="h-10 cursor-pointer rounded-[9px] border border-neutral-border px-4 text-[13px] font-semibold text-deep-charcoal"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={saving || !feedback.trim()}
                  onClick={() => handlePublish("published")}
                  className="h-10 cursor-pointer rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
                >
                  {saving ? "Publishing..." : "Publish Feedback"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
