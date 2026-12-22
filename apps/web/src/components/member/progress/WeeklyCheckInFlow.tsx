"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, Lock, ShieldCheck } from "lucide-react";
import { SuccessState } from "@/components/member/shared/SuccessState";

const TOTAL_STEPS = 5;

const TRAINING_FEELINGS = [
  "Strong & energized",
  "Steady & consistent",
  "A little challenging, but manageable",
  "Low energy this week",
] as const;

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxWidth = 720;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve("");
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function WeeklyCheckInFlow({ defaultWeek }: { defaultWeek: number }) {
  const [step, setStep] = useState(1);
  const [energyLevel, setEnergyLevel] = useState(4);
  const [sleepQuality, setSleepQuality] = useState(4);
  const [stressLevel, setStressLevel] = useState(2);
  const [workoutsCompleted, setWorkoutsCompleted] = useState(3);
  const [trainingFeeling, setTrainingFeeling] = useState<string>(
    TRAINING_FEELINGS[1]
  );
  const [weightKg, setWeightKg] = useState("");
  const [waistCm, setWaistCm] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [wins, setWins] = useState("");
  const [challenges, setChallenges] = useState("");
  const [coachQuestion, setCoachQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      setPhotoDataUrl(compressed);
      setPhotoName(file.name);
    } catch {
      setError("Could not process that image. You can skip or try another.");
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/progress/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekNumber: defaultWeek,
          energyLevel,
          sleepQuality,
          stressLevel,
          workoutsCompleted,
          trainingFeeling,
          weightKg,
          waistCm,
          photoDataUrl,
          wins,
          challenges,
          coachQuestion,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Unable to save your check-in right now.");
      }
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please retry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <SuccessState
        headline="Check-in sent."
        message="Awaiting coach review. Thank you for taking a quiet moment to reflect on your week."
        primaryHref="/app/progress"
        primaryLabel="Back to Progress"
        secondaryHref="/app"
        secondaryLabel="Go to Home"
        stats={[
          { label: "Week", value: `W${defaultWeek}` },
          { label: "Sessions", value: String(workoutsCompleted) },
          { label: "Energy", value: `${energyLevel}/5` },
        ]}
      />
    );
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link
          href="/app/progress"
          className="inline-flex min-h-[40px] items-center gap-2 text-[14px] font-semibold text-muted-sage hover:text-deep-charcoal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Progress
        </Link>
        <span className="text-[12px] font-semibold uppercase tracking-[1.4px] text-burgundy tabular-nums">
          STEP {step} OF {TOTAL_STEPS}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-soft-mist">
        <div
          style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          className="h-full rounded-full bg-burgundy transition-all duration-300"
        />
      </div>

      {/* Step Card */}
      <div className="rounded-[16px] border border-neutral-border bg-pure-white p-6 sm:p-8">
        {step === 1 && (
          <div className="flex flex-col gap-6">
            <div>
              <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
                WEEK {defaultWeek} · WELLBEING
              </span>
              <h1 className="mt-1 font-serif text-[30px] font-medium text-deep-charcoal">
                How did your body feel this week?
              </h1>
              <p className="mt-1 text-[14.5px] text-muted-sage">
                Rate each from 1 (low) to 5 (high).
              </p>
            </div>

            {(
              [
                { label: "Overall energy", value: energyLevel, setter: setEnergyLevel },
                { label: "Sleep quality", value: sleepQuality, setter: setSleepQuality },
                { label: "Daily stress", value: stressLevel, setter: setStressLevel },
              ] as const
            ).map((metric) => (
              <div key={metric.label} className="flex flex-col gap-2.5">
                <span className="text-[14px] font-semibold text-deep-charcoal">
                  {metric.label}
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => metric.setter(n)}
                      className={`h-11 rounded-[10px] border text-[14px] font-semibold tabular-nums transition-colors ${
                        metric.value === n
                          ? "border-burgundy bg-burgundy text-pure-white"
                          : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-6">
            <div>
              <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
                WEEK {defaultWeek} · TRAINING
              </span>
              <h1 className="mt-1 font-serif text-[30px] font-medium text-deep-charcoal">
                How did your workouts go?
              </h1>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-[14px] font-semibold text-deep-charcoal">
                Workouts completed this week
              </span>
              <div className="grid grid-cols-6 gap-2">
                {[0, 1, 2, 3, 4, 5].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setWorkoutsCompleted(count)}
                    className={`h-11 rounded-[10px] border text-[14px] font-semibold tabular-nums transition-colors ${
                      workoutsCompleted === count
                        ? "border-burgundy bg-burgundy text-pure-white"
                        : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                    }`}
                  >
                    {count === 5 ? "5+" : count}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-[14px] font-semibold text-deep-charcoal">
                Overall training rhythm
              </span>
              <div className="flex flex-col gap-2">
                {TRAINING_FEELINGS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setTrainingFeeling(option)}
                    className={`min-h-[46px] rounded-[10px] border px-4 text-left text-[14px] font-medium transition-colors ${
                      trainingFeeling === option
                        ? "border-burgundy bg-burgundy-tint text-burgundy"
                        : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-6">
            <div>
              <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
                WEEK {defaultWeek} · MEASUREMENTS (OPTIONAL)
              </span>
              <h1 className="mt-1 font-serif text-[30px] font-medium text-deep-charcoal">
                Log optional measurements
              </h1>
              <p className="mt-1 text-[14.5px] text-muted-sage">
                Skip anytime if you prefer. New measurements are saved alongside
                your history without overwriting past weeks.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13.5px] font-semibold text-deep-charcoal">
                  Current weight (kg)
                </span>
                <input
                  type="number"
                  step="0.1"
                  inputMode="decimal"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="Optional"
                  className="h-12 rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[15px] text-deep-charcoal focus:border-burgundy focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13.5px] font-semibold text-deep-charcoal">
                  Waist measurement (cm)
                </span>
                <input
                  type="number"
                  step="0.1"
                  inputMode="decimal"
                  value={waistCm}
                  onChange={(e) => setWaistCm(e.target.value)}
                  placeholder="Optional"
                  className="h-12 rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[15px] text-deep-charcoal focus:border-burgundy focus:outline-none"
                />
              </label>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-6">
            <div>
              <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
                WEEK {defaultWeek} · PROGRESS PHOTO (OPTIONAL)
              </span>
              <h1 className="mt-1 font-serif text-[30px] font-medium text-deep-charcoal">
                Add a private check-in photo
              </h1>
              <p className="mt-1 text-[14.5px] text-muted-sage">
                Optional visual milestone so you can look back on your progress.
              </p>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[14px] border border-dashed border-soft-sage bg-soft-mist/60 px-6 py-10 text-center transition-colors hover:bg-pale-sage/50">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pure-white text-burgundy">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[14.5px] font-semibold text-deep-charcoal">
                  {photoName ? `Selected: ${photoName}` : "Choose from gallery or camera"}
                </p>
                <p className="mt-0.5 text-[12.5px] text-muted-sage">
                  Automatically compressed for fast mobile uploads
                </p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>

            <div className="flex items-start gap-2.5 rounded-[12px] bg-pale-sage/70 p-4 text-[13px] text-deep-charcoal">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-dark-forest" />
              <p>
                Your progress photos are private. They are never shared publicly
                or visible to other members.
              </p>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="flex flex-col gap-5">
            <div>
              <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
                WEEK {defaultWeek} · REFLECTION
              </span>
              <h1 className="mt-1 font-serif text-[30px] font-medium text-deep-charcoal">
                Anything you&apos;d like to share?
              </h1>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13.5px] font-semibold text-deep-charcoal">
                One win you&apos;re proud of this week
              </span>
              <textarea
                rows={2}
                value={wins}
                onChange={(e) => setWins(e.target.value)}
                placeholder="e.g. Showed up for all three strength workouts even on a busy week."
                className="rounded-[10px] border border-neutral-border bg-pure-white p-3.5 text-[14.5px] text-deep-charcoal focus:border-burgundy focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13.5px] font-semibold text-deep-charcoal">
                Any challenges or low-energy moments? (optional)
              </span>
              <textarea
                rows={2}
                value={challenges}
                onChange={(e) => setChallenges(e.target.value)}
                placeholder="e.g. Late nights made morning sessions harder."
                className="rounded-[10px] border border-neutral-border bg-pure-white p-3.5 text-[14.5px] text-deep-charcoal focus:border-burgundy focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13.5px] font-semibold text-deep-charcoal">
                Question for your coach (optional)
              </span>
              <textarea
                rows={2}
                value={coachQuestion}
                onChange={(e) => setCoachQuestion(e.target.value)}
                placeholder="Ask about form, substitutions, or scheduling."
                className="rounded-[10px] border border-neutral-border bg-pure-white p-3.5 text-[14.5px] text-deep-charcoal focus:border-burgundy focus:outline-none"
              />
            </label>

            <div className="flex items-center gap-2 text-[12.5px] text-muted-sage">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Saved securely to your personal progress history.
            </div>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-[10px] bg-danger-soft px-4 py-3 text-[13.5px] font-medium text-danger"
          >
            {error}
          </p>
        )}

        {/* Footer Controls */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-neutral-border pt-5">
          <button
            type="button"
            disabled={step === 1 || submitting}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex h-11 items-center justify-center rounded-[10px] border border-neutral-border px-5 text-[14px] font-semibold text-deep-charcoal hover:bg-soft-mist disabled:opacity-40"
          >
            Back
          </button>

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-burgundy px-6 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover"
            >
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-burgundy px-7 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
            >
              {submitting ? "Sending check-in..." : "Submit Check-In"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
