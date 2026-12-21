"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  Check,
  Clock,
  Home,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BRAND } from "@/lib/landing-data";
import {
  EXPERIENCE_LEVELS,
  FITNESS_GOALS,
  TRAINING_FREQUENCIES,
  TRAINING_LOCATIONS,
  getStepsForTrack,
  type AccessTrack,
  type OnboardingData,
  type OnboardingStepKey,
} from "@/lib/onboarding";

interface OnboardingFlowProps {
  firstName: string;
  track: AccessTrack;
  initialData: OnboardingData;
}

/** Downscales a chosen image on the client so uploads stay fast on slow mobile networks. */
async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function OnboardingFlow({
  firstName,
  track,
  initialData,
}: OnboardingFlowProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const steps = getStepsForTrack(track);
  const totalSteps = steps.length;

  // Determine starting screen (resume where user left off if they disconnected mid-flow)
  const initialScreen: OnboardingStepKey = (() => {
    if (initialData.lastCompletedStep > 0) {
      const resumeIdx = Math.min(initialData.lastCompletedStep, totalSteps - 1);
      return steps[resumeIdx]?.key ?? "welcome";
    }
    return "welcome";
  })();

  const [currentScreen, setCurrentScreen] =
    useState<OnboardingStepKey>(initialScreen);
  const [form, setForm] = useState<OnboardingData>(initialData);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeStepIndex = steps.findIndex((s) => s.key === currentScreen);
  const progressPercent =
    currentScreen === "welcome"
      ? 0
      : currentScreen === "complete"
        ? 100
        : Math.round(((activeStepIndex + 1) / totalSteps) * 100);

  async function saveProgress(
    partial: Partial<OnboardingData> & { complete?: boolean }
  ): Promise<boolean> {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partial),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setError(json.error || "Could not save your answer. Please try again.");
        return false;
      }
      return true;
    } catch {
      setError("Network interrupted. Please check your connection and retry.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  function goBack() {
    setError(null);
    if (currentScreen === "complete") {
      setCurrentScreen(steps[totalSteps - 1]?.key ?? "welcome");
      return;
    }
    if (activeStepIndex <= 0) {
      setCurrentScreen("welcome");
      return;
    }
    setCurrentScreen(steps[activeStepIndex - 1].key);
  }

  async function advanceFromCurrentStep(options?: { skip?: boolean }) {
    const isLastQuestion = activeStepIndex === totalSteps - 1;
    const nextStepNumber = activeStepIndex + 1;

    const payload: Partial<OnboardingData> & { complete?: boolean } = {
      lastCompletedStep: nextStepNumber,
    };

    if (currentScreen === "goal") {
      payload.fitnessGoal = options?.skip ? "" : form.fitnessGoal;
    } else if (currentScreen === "body") {
      payload.startingWeightKg = options?.skip ? "" : form.startingWeightKg;
      payload.heightCm = options?.skip ? "" : form.heightCm;
      payload.startingWaistCm = options?.skip ? "" : form.startingWaistCm;
    } else if (currentScreen === "experience") {
      payload.trainingExperience = form.trainingExperience;
    } else if (currentScreen === "training") {
      payload.trainingLocation = form.trainingLocation;
      payload.trainingFrequency = form.trainingFrequency;
    } else if (currentScreen === "photo") {
      payload.startingPhotoKey = options?.skip ? "" : form.startingPhotoKey;
    }

    if (isLastQuestion) {
      payload.complete = true;
    }

    const ok = await saveProgress(payload);
    if (!ok) return;

    if (isLastQuestion) {
      setCurrentScreen("complete");
    } else {
      setCurrentScreen(steps[activeStepIndex + 1].key);
    }
  }

  async function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setError("Please select an image smaller than 15MB.");
      return;
    }
    setError(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      setForm((prev) => ({ ...prev, startingPhotoKey: compressed }));
    } catch {
      setError("Could not process that image. Please try another photo.");
    }
  }

  const canContinue = (() => {
    if (saving) return false;
    if (currentScreen === "goal") {
      return track === "cookbook" ? true : Boolean(form.fitnessGoal);
    }
    if (currentScreen === "body") {
      return true; // Skippable or partial
    }
    if (currentScreen === "experience") {
      return Boolean(form.trainingExperience);
    }
    if (currentScreen === "training") {
      return Boolean(form.trainingLocation && form.trainingFrequency);
    }
    if (currentScreen === "photo") {
      return true;
    }
    return true;
  })();

  return (
    <div className="min-h-dvh bg-cream text-ink">
      {/* PERSISTENT DESKTOP LEFT SIDEBAR */}
      <aside className="fixed left-0 top-0 z-30 hidden h-full w-[34%] max-w-[440px] flex-col justify-between overflow-y-auto border-r border-sand/60 bg-light-sand p-9 lg:flex">
        <div className="space-y-9">
          {/* Brand Wordmark */}
          <div className="flex items-center justify-between">
            <span className="font-serif text-[26px] font-semibold tracking-[0.04em] text-burgundy">
              {BRAND.name}
            </span>
            <span className="rounded bg-cream/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-olive">
              {track === "cookbook"
                ? "Cookbook"
                : track === "bundle"
                  ? "Bundle"
                  : "Training"}
            </span>
          </div>

          {/* Sidebar Intro */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-burgundy">
              PERSONALIZED ROADMAP
            </p>
            <h2 className="font-serif text-[30px] font-medium leading-[1.15] text-ink">
              Let&apos;s set up your{" "}
              <span className="italic font-normal text-burgundy">journey.</span>
            </h2>
            <p className="text-[14px] leading-[1.6] text-ink-secondary">
              A few quick questions so your dashboard and progress tracker feel
              personal.
            </p>
          </div>

          {/* Persistent Step Navigation */}
          <nav aria-label="Onboarding steps" className="space-y-2">
            {steps.map((step, idx) => {
              const isCurrent = step.key === currentScreen;
              const isCompleted =
                currentScreen === "complete" ||
                (activeStepIndex > idx && activeStepIndex !== -1) ||
                form.lastCompletedStep > idx;

              return (
                <button
                  key={step.key}
                  type="button"
                  disabled={!isCompleted && !isCurrent}
                  onClick={() => {
                    if (isCompleted || isCurrent) {
                      setError(null);
                      setCurrentScreen(step.key);
                    }
                  }}
                  className={`flex w-full items-center gap-3.5 rounded-lg p-3 text-left transition-colors ${
                    isCurrent
                      ? "bg-cream text-ink shadow-[0_2px_12px_rgba(48,37,34,0.05)]"
                      : isCompleted
                        ? "cursor-pointer text-ink/85 hover:bg-cream/60"
                        : "cursor-default text-ink-muted"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11.5px] font-semibold tabular-nums transition-colors ${
                      isCurrent
                        ? "bg-burgundy text-cream"
                        : isCompleted
                          ? "bg-olive text-cream"
                          : "border border-sand bg-cream/70 text-ink-muted"
                    }`}
                  >
                    {isCompleted && !isCurrent ? (
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    ) : (
                      step.numberLabel
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold leading-tight">
                      {step.sidebarTitle}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-ink-secondary">
                      {step.sidebarSubtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Trainer Card */}
        <div className="mt-8 flex items-center justify-between rounded-xl border border-sand/60 bg-cream/85 p-3.5">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-sand">
              <Image
                src="/images/landing/hero-creator.jpg"
                alt={BRAND.creatorName}
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-[13.5px] font-semibold leading-tight text-ink">
                {BRAND.creatorName}
              </p>
              <p className="text-[11.5px] text-ink-secondary">
                {BRAND.name} Coach
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded bg-olive-soft px-2.5 py-1 text-[11px] font-semibold text-olive">
            <Clock className="h-3 w-3" />
            ~1–2 min
          </span>
        </div>
      </aside>

      {/* MAIN COLUMN (Right on Desktop, Full-Width on Mobile) */}
      <div className="flex min-h-dvh flex-col lg:pl-[34%]">
        {/* COMPACT MOBILE TOP HEADER & PROGRESS BAR */}
        <header className="sticky top-0 z-40 border-b border-sand/50 bg-cream/95 backdrop-blur-sm lg:hidden">
          <div className="flex h-16 items-center justify-between px-5">
            <span className="font-serif text-[22px] font-semibold tracking-[0.04em] text-burgundy">
              {BRAND.name}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-burgundy tabular-nums">
                {currentScreen === "welcome"
                  ? "Welcome"
                  : currentScreen === "complete"
                    ? "All Set"
                    : `Step ${activeStepIndex + 1} / ${totalSteps}`}
              </span>
              <div className="relative h-8 w-8 overflow-hidden rounded-full border border-sand">
                <Image
                  src="/images/landing/hero-creator.jpg"
                  alt={BRAND.creatorName}
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
          <div className="h-1 w-full bg-light-sand">
            <div
              className="h-1 bg-burgundy transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </header>

        {/* ANIMATED QUESTION VIEWPORT */}
        <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-center px-5 py-10 sm:px-8 lg:py-14">
          {/* WELCOME SCREEN */}
          {currentScreen === "welcome" && (
            <div
              key="welcome"
              className="animate-editorial-up space-y-7 text-center"
            >
              <span className="inline-flex items-center gap-2 rounded bg-olive-soft px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
                WELCOME TO THE PROGRAM
              </span>

              <div>
                <h1 className="font-serif text-[40px] font-medium leading-[1.08] text-burgundy sm:text-[50px]">
                  Welcome,{" "}
                  <span className="italic font-normal">{firstName}!</span>
                </h1>
                <p className="mt-3 font-serif text-[22px] text-ink">
                  Let&apos;s make this journey yours.
                </p>
                <p className="mx-auto mt-2 max-w-[420px] text-[15px] leading-[1.65] text-ink-secondary">
                  A few quick questions and you&apos;re ready to begin.
                </p>
              </div>

              {/* Trainer Editorial Photo */}
              <div className="relative mx-auto aspect-[4/3] w-full max-w-[440px] overflow-hidden rounded-xl border border-sand/60 bg-light-sand shadow-[0_8px_28px_rgba(48,37,34,0.07)]">
                <Image
                  src="/images/landing/hero-creator.jpg"
                  alt="Your Dream Body coach welcoming you to the program"
                  fill
                  priority
                  sizes="(max-width: 640px) 100vw, 440px"
                  className="object-cover object-top"
                />
              </div>

              <div className="mx-auto max-w-[380px] space-y-3 pt-1">
                <button
                  type="button"
                  onClick={() => setCurrentScreen(steps[0].key)}
                  className="group inline-flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-burgundy px-7 text-[15px] font-medium text-cream transition-colors hover:bg-burgundy-hover"
                >
                  Let&apos;s get started
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
                <p className="inline-flex items-center justify-center gap-1.5 text-[12.5px] text-ink-muted">
                  <ShieldCheck className="h-4 w-4 text-olive" />
                  Takes about 1–2 minutes · Saved automatically as you go
                </p>
              </div>
            </div>
          )}

          {/* STEP 1 — FITNESS GOAL */}
          {currentScreen === "goal" && (
            <div key="goal" className="animate-editorial-up">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-burgundy">
                STEP {activeStepIndex + 1} OF {totalSteps} · YOUR GOAL
              </p>
              <h1 className="mt-3 font-serif text-[36px] font-medium leading-[1.1] text-burgundy sm:text-[42px]">
                What&apos;s your{" "}
                <span className="italic font-normal">main goal?</span>
              </h1>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-ink-secondary">
                Choose what matters most to you right now.
              </p>

              <div
                role="radiogroup"
                aria-label="Primary fitness goal"
                className="mt-7 space-y-3"
              >
                {FITNESS_GOALS.map((goal) => {
                  const selected = form.fitnessGoal === goal.value;
                  return (
                    <button
                      key={goal.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, fitnessGoal: goal.value }))
                      }
                      className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all sm:p-5 ${
                        selected
                          ? "border-burgundy bg-burgundy-soft/55 ring-1 ring-burgundy"
                          : "border-sand/65 bg-white hover:border-burgundy/45"
                      }`}
                    >
                      <div>
                        <p className="text-[15.5px] font-semibold text-ink">
                          {goal.label}
                        </p>
                        <p className="mt-0.5 text-[13.5px] text-ink-secondary">
                          {goal.description}
                        </p>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          selected
                            ? "border-burgundy bg-burgundy text-cream"
                            : "border-sand bg-cream text-transparent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2 — BODY DETAILS (NO BMI / NO MEDICAL / SKIPPABLE) */}
          {currentScreen === "body" && (
            <div key="body" className="animate-editorial-up">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-burgundy">
                STEP {activeStepIndex + 1} OF {totalSteps} · BODY DETAILS
              </p>
              <h1 className="mt-3 font-serif text-[36px] font-medium leading-[1.1] text-burgundy sm:text-[42px]">
                Let&apos;s set your{" "}
                <span className="italic font-normal">starting point.</span>
              </h1>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-ink-secondary">
                These measurements help you track your progress. You can skip
                any field you prefer not to share.
              </p>

              <div className="mt-7 space-y-4">
                <div className="rounded-xl border border-sand/65 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="onboarding-weight"
                      className="text-[13.5px] font-semibold text-ink"
                    >
                      Current weight
                    </label>
                    <span className="text-[12px] text-ink-muted">Baseline</span>
                  </div>
                  <div className="relative mt-2.5 flex items-center">
                    <input
                      id="onboarding-weight"
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      min="25"
                      max="300"
                      value={form.startingWeightKg}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          startingWeightKg: e.target.value,
                        }))
                      }
                      placeholder="e.g. 68"
                      className="h-13 w-full rounded-md border border-sand/75 bg-cream/40 px-4 pr-14 text-[17px] font-medium tabular-nums text-ink placeholder:text-ink-muted focus:border-burgundy focus:bg-white focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-3.5 rounded bg-light-sand px-2.5 py-1 text-[12px] font-semibold text-ink-secondary">
                      kg
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-sand/65 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="onboarding-height"
                      className="text-[13.5px] font-semibold text-ink"
                    >
                      Height
                    </label>
                    <span className="text-[12px] text-ink-muted">Baseline</span>
                  </div>
                  <div className="relative mt-2.5 flex items-center">
                    <input
                      id="onboarding-height"
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      min="100"
                      max="250"
                      value={form.heightCm}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          heightCm: e.target.value,
                        }))
                      }
                      placeholder="e.g. 168"
                      className="h-13 w-full rounded-md border border-sand/75 bg-cream/40 px-4 pr-14 text-[17px] font-medium tabular-nums text-ink placeholder:text-ink-muted focus:border-burgundy focus:bg-white focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-3.5 rounded bg-light-sand px-2.5 py-1 text-[12px] font-semibold text-ink-secondary">
                      cm
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-sand/65 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="onboarding-waist"
                      className="text-[13.5px] font-semibold text-ink"
                    >
                      Waist measurement
                    </label>
                    <span className="rounded bg-olive-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-olive">
                      Optional
                    </span>
                  </div>
                  <div className="relative mt-2.5 flex items-center">
                    <input
                      id="onboarding-waist"
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      min="40"
                      max="200"
                      value={form.startingWaistCm}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          startingWaistCm: e.target.value,
                        }))
                      }
                      placeholder="e.g. 74"
                      className="h-13 w-full rounded-md border border-sand/75 bg-cream/40 px-4 pr-14 text-[17px] font-medium tabular-nums text-ink placeholder:text-ink-muted focus:border-burgundy focus:bg-white focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-3.5 rounded bg-light-sand px-2.5 py-1 text-[12px] font-semibold text-ink-secondary">
                      cm
                    </span>
                  </div>
                </div>

                <p className="flex items-center gap-2 pt-1 text-[12.5px] text-ink-muted">
                  <Lock className="h-3.5 w-3.5 text-olive" />
                  Your measurements are stored securely and only used for your
                  personal progress history.
                </p>
              </div>
            </div>
          )}

          {/* STEP 3 — TRAINING EXPERIENCE */}
          {currentScreen === "experience" && (
            <div key="experience" className="animate-editorial-up">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-burgundy">
                STEP {activeStepIndex + 1} OF {totalSteps} · EXPERIENCE
              </p>
              <h1 className="mt-3 font-serif text-[36px] font-medium leading-[1.1] text-burgundy sm:text-[42px]">
                What&apos;s your training{" "}
                <span className="italic font-normal">experience?</span>
              </h1>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-ink-secondary">
                This helps us tailor coaching cues and support your pace.
              </p>

              <div
                role="radiogroup"
                aria-label="Training experience level"
                className="mt-7 space-y-3.5"
              >
                {EXPERIENCE_LEVELS.map((level) => {
                  const selected = form.trainingExperience === level.value;
                  return (
                    <button
                      key={level.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          trainingExperience: level.value,
                        }))
                      }
                      className={`flex w-full cursor-pointer items-start justify-between gap-4 rounded-xl border p-5 text-left transition-all ${
                        selected
                          ? "border-burgundy bg-burgundy-soft/55 ring-1 ring-burgundy"
                          : "border-sand/65 bg-white hover:border-burgundy/45"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-serif text-[18px] font-semibold ${
                            selected
                              ? "bg-burgundy text-cream"
                              : "bg-light-sand text-burgundy"
                          }`}
                        >
                          {level.number}
                        </span>
                        <div>
                          <p className="text-[16px] font-semibold text-ink">
                            {level.label}
                          </p>
                          <p className="mt-1 text-[14px] leading-relaxed text-ink-secondary">
                            {level.description}
                          </p>
                          <p className="mt-2 text-[12px] font-medium text-olive">
                            {level.note}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          selected
                            ? "border-burgundy bg-burgundy text-cream"
                            : "border-sand bg-cream text-transparent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4 — TRAINING PREFERENCES */}
          {currentScreen === "training" && (
            <div key="training" className="animate-editorial-up">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-burgundy">
                STEP {activeStepIndex + 1} OF {totalSteps} · TRAINING
              </p>
              <h1 className="mt-3 font-serif text-[36px] font-medium leading-[1.1] text-burgundy sm:text-[42px]">
                Where will you{" "}
                <span className="italic font-normal">mostly train?</span>
              </h1>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-ink-secondary">
                Choose your preferred space and weekly rhythm.
              </p>

              {/* Location Selector */}
              <div
                role="radiogroup"
                aria-label="Preferred training location"
                className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {TRAINING_LOCATIONS.map((loc) => {
                  const selected = form.trainingLocation === loc.value;
                  const Icon =
                    loc.value === "gym"
                      ? Building2
                      : loc.value === "home"
                        ? Home
                        : RefreshCw;
                  return (
                    <button
                      key={loc.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          trainingLocation: loc.value,
                        }))
                      }
                      className={`flex cursor-pointer flex-col items-center rounded-xl border p-5 text-center transition-all ${
                        selected
                          ? "border-burgundy bg-burgundy-soft/55 ring-1 ring-burgundy"
                          : "border-sand/65 bg-white hover:border-burgundy/45"
                      }`}
                    >
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full ${
                          selected
                            ? "bg-burgundy text-cream"
                            : "bg-light-sand text-burgundy"
                        }`}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.6} />
                      </span>
                      <span className="mt-3 text-[15px] font-semibold text-ink">
                        {loc.label}
                      </span>
                      <span className="mt-1 text-[12.5px] text-ink-secondary">
                        {loc.description}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Frequency Selector */}
              <div className="mt-7 rounded-xl border border-sand/65 bg-white p-5 sm:p-6">
                <p className="text-[14.5px] font-semibold text-ink">
                  How many days per week can you train?
                </p>
                <p className="mt-1 text-[13px] text-ink-secondary">
                  Consistency always beats burnout.
                </p>

                <div
                  role="radiogroup"
                  aria-label="Training days per week"
                  className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                >
                  {TRAINING_FREQUENCIES.map((freq) => {
                    const selected = form.trainingFrequency === freq.value;
                    return (
                      <button
                        key={freq.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            trainingFrequency: freq.value,
                          }))
                        }
                        className={`h-12 cursor-pointer rounded-md border text-[14px] font-semibold transition-colors ${
                          selected
                            ? "border-olive bg-olive text-cream"
                            : "border-sand/70 bg-cream/50 text-ink hover:border-olive/60"
                        }`}
                      >
                        {freq.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5 — STARTING PROGRESS PHOTO (OPTIONAL WEEK 0) */}
          {currentScreen === "photo" && (
            <div key="photo" className="animate-editorial-up">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-burgundy">
                STEP {activeStepIndex + 1} OF {totalSteps} · YOUR PROGRESS
              </p>
              <h1 className="mt-3 font-serif text-[36px] font-medium leading-[1.1] text-burgundy sm:text-[42px]">
                Every journey has a{" "}
                <span className="italic font-normal">starting point.</span>
              </h1>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-ink-secondary">
                Add a starting photo so you can look back at how far you&apos;ve
                come. This becomes your private Week 0 entry.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />

              <div className="mt-7">
                {form.startingPhotoKey ? (
                  <div className="flex flex-col items-center rounded-xl border border-sand/70 bg-white p-6 text-center">
                    <div className="relative h-60 w-48 overflow-hidden rounded-lg border border-sand/60 bg-light-sand">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.startingPhotoKey}
                        alt="Starting Week 0 progress preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-sand px-4 text-[13px] font-medium text-ink hover:border-burgundy hover:text-burgundy"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        Replace photo
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            startingPhotoKey: "",
                          }))
                        }
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-danger/30 px-4 text-[13px] font-medium text-danger hover:bg-danger-soft"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="group flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-sand bg-white px-6 py-11 text-center transition-colors hover:border-burgundy"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-light-sand text-burgundy transition-transform duration-200 group-hover:scale-105">
                      <Camera className="h-6 w-6" strokeWidth={1.6} />
                    </span>
                    <span className="mt-4 text-[15.5px] font-semibold text-ink">
                      Add progress photo
                    </span>
                    <span className="mt-1 text-[13.5px] text-ink-secondary">
                      Take a photo or choose from your gallery
                    </span>
                  </button>
                )}

                <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-olive/20 bg-olive-soft/65 p-4 text-[13px] leading-relaxed text-ink/85">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-olive" />
                  <p>
                    Your progress photos are private. They won&apos;t be shared
                    publicly or with the coach without your permission.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* COMPLETION SCREEN */}
          {currentScreen === "complete" && (
            <div
              key="complete"
              className="animate-editorial-up space-y-6 text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-olive text-cream">
                <Sparkles className="h-7 w-7" strokeWidth={1.6} />
              </div>

              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-olive">
                  ONBOARDING COMPLETE
                </p>
                <h1 className="mt-3 font-serif text-[42px] font-medium leading-[1.08] text-burgundy sm:text-[52px]">
                  You&apos;re all{" "}
                  <span className="italic font-normal">set!</span>
                </h1>
                <p className="mt-3 font-serif text-[23px] text-ink">
                  Your journey starts today.
                </p>
                <p className="mx-auto mt-2 max-w-[420px] text-[15px] leading-[1.7] text-ink-secondary">
                  Train at your pace. Stay consistent. Celebrate your progress.
                </p>
              </div>

              <div className="mx-auto max-w-[360px] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    router.push("/app");
                    router.refresh();
                  }}
                  className="group inline-flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-burgundy px-7 text-[15px] font-medium text-cream transition-colors hover:bg-burgundy-hover"
                >
                  Go to my dashboard
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          )}

          {/* INLINE ERROR */}
          {error && (
            <div
              role="alert"
              className="mt-5 rounded-md border border-danger/30 bg-danger-soft px-4 py-3 text-[13.5px] text-danger"
            >
              {error}
            </div>
          )}

          {/* PERSISTENT FOOTER CONTROLS FOR QUESTION STEPS */}
          {currentScreen !== "welcome" && currentScreen !== "complete" && (
            <div className="mt-9 flex flex-col-reverse gap-3 border-t border-sand/50 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                disabled={saving}
                onClick={goBack}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-sand/80 px-5 text-[14px] font-medium text-ink-secondary transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                {(currentScreen === "body" ||
                  currentScreen === "photo" ||
                  (currentScreen === "goal" && track === "cookbook")) && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => advanceFromCurrentStep({ skip: true })}
                    className="inline-flex h-12 cursor-pointer items-center justify-center px-5 text-[14px] font-medium text-ink-secondary transition-colors hover:text-burgundy disabled:opacity-50"
                  >
                    Skip for now
                  </button>
                )}

                <button
                  type="button"
                  disabled={!canContinue}
                  onClick={() => advanceFromCurrentStep()}
                  className="group inline-flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-md bg-burgundy px-7 text-[15px] font-medium text-cream transition-colors hover:bg-burgundy-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : activeStepIndex === totalSteps - 1 ? (
                    <>
                      Finish setup
                      <Check className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
