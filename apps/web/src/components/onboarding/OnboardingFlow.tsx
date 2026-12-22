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
  Home,
  Loader2,
  RefreshCw,
  ShieldCheck,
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
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);
  const [emailOptIn, setEmailOptIn] = useState(false);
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
    partial: Partial<OnboardingData> & {
      whatsappNumber?: string;
      whatsappOptIn?: boolean;
      emailRemindersOptIn?: boolean;
      complete?: boolean;
    }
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

    const payload: Partial<OnboardingData> & {
      whatsappNumber?: string;
      whatsappOptIn?: boolean;
      emailRemindersOptIn?: boolean;
      complete?: boolean;
    } = {
      lastCompletedStep: nextStepNumber,
    };

    if (currentScreen === "goal") {
      payload.fitnessGoal = options?.skip ? "" : form.fitnessGoal;
      payload.whatsappNumber = whatsappNumber.trim();
      payload.whatsappOptIn = whatsappOptIn;
      payload.emailRemindersOptIn = emailOptIn;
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

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      setForm((prev) => ({ ...prev, startingPhotoKey: compressed }));
    } catch {
      setError("Could not process that photo. Please try another image.");
    }
  }

  const canContinue = (() => {
    if (currentScreen === "goal") return Boolean(form.fitnessGoal) || track === "cookbook";
    if (currentScreen === "experience") return Boolean(form.trainingExperience);
    if (currentScreen === "training") {
      return Boolean(form.trainingLocation && form.trainingFrequency);
    }
    return true;
  })();

  const isOptionalStep =
    currentScreen === "body" ||
    currentScreen === "photo" ||
    (currentScreen === "goal" && track === "cookbook");

  return (
    <div className="flex min-h-dvh flex-col bg-pure-white text-deep-charcoal lg:flex-row">
      {/* Persistent Desktop Left Pale Sage Progress Sidebar (~34%) */}
      <aside className="hidden lg:flex lg:w-[34%] lg:max-w-[440px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-neutral-border lg:bg-pale-sage lg:p-10">
        <div>
          <p className="font-serif text-[26px] font-semibold tracking-[0.02em] text-burgundy">
            {BRAND.name}.
          </p>

          <h2 className="mt-10 font-serif text-[34px] font-medium leading-[1.12] text-deep-charcoal">
            Your journey{" "}
            <span className="italic font-normal text-burgundy">
              starts here.
            </span>
          </h2>
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted-sage">
            A few details to make your experience more personal.
          </p>

          {/* Vertical Step Progress List */}
          <ol className="mt-10 flex flex-col gap-5">
            {steps.map((step, idx) => {
              const isCompleted =
                currentScreen === "complete" ||
                (activeStepIndex >= 0 && idx < activeStepIndex);
              const isCurrent = activeStepIndex === idx;
              return (
                <li key={step.key} className="flex items-start gap-3.5">
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold transition-colors ${
                      isCompleted
                        ? "bg-dark-forest text-pure-white"
                        : isCurrent
                          ? "bg-burgundy text-pure-white"
                          : "border border-soft-sage bg-pure-white/70 text-muted-sage"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <div>
                    <p
                      className={`text-[14px] font-semibold ${
                        isCurrent || isCompleted
                          ? "text-deep-charcoal"
                          : "text-muted-sage"
                      }`}
                    >
                      {step.sidebarTitle}
                    </p>
                    <p className="text-[12.5px] text-muted-sage">
                      {step.sidebarSubtitle}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <p className="font-serif text-[18px] italic text-dark-forest">
          Progress, not perfection.
        </p>
      </aside>

      {/* Mobile Compact Sticky Top Progress Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-border bg-pure-white/95 px-6 py-4 backdrop-blur-sm lg:hidden">
        <div className="flex items-center justify-between">
          <span className="font-serif text-[22px] font-semibold text-burgundy">
            {BRAND.name}.
          </span>
          {activeStepIndex >= 0 && (
            <span className="text-[11.5px] font-semibold uppercase tracking-[1.4px] text-muted-sage tabular-nums">
              Step {activeStepIndex + 1} of {totalSteps}
            </span>
          )}
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-soft-mist">
          <div
            style={{ width: `${Math.max(progressPercent, 8)}%` }}
            className="h-full rounded-full bg-burgundy transition-all duration-300 ease-out"
          />
        </div>
      </header>

      {/* Right Dynamic Pure White Content Panel */}
      <main className="flex flex-1 flex-col justify-between px-6 py-8 sm:px-10 lg:px-16 lg:py-12">
        <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center">
          {/* Desktop thin progress bar */}
          {activeStepIndex >= 0 && (
            <div className="mb-8 hidden lg:block">
              <div className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-[1.4px] text-muted-sage tabular-nums">
                <span>
                  Step {activeStepIndex + 1} of {totalSteps} ·{" "}
                  {steps[activeStepIndex]?.eyebrow}
                </span>
                <span className="text-burgundy">{progressPercent}%</span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-soft-mist">
                <div
                  style={{ width: `${progressPercent}%` }}
                  className="h-full rounded-full bg-burgundy transition-all duration-300 ease-out"
                />
              </div>
            </div>
          )}

          {/* Animated Step Container */}
          <div key={currentScreen} className="animate-editorial-up">
            {/* WELCOME SCREEN */}
            {currentScreen === "welcome" && (
              <div className="flex flex-col gap-6">
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-pale-sage bg-soft-mist">
                  <Image
                    src="/images/landing/hero-creator.jpg"
                    alt={BRAND.creatorName}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-[11.5px] font-semibold uppercase tracking-[1.8px] text-dark-forest">
                    WELCOME TO {BRAND.name.toUpperCase()}
                  </p>
                  <h1 className="mt-2 font-serif text-[38px] font-medium leading-[1.08] text-deep-charcoal sm:text-[46px]">
                    Welcome,{" "}
                    <span className="italic font-normal text-burgundy">
                      {firstName}.
                    </span>
                  </h1>
                  <p className="mt-3 text-[15.5px] leading-[1.65] text-muted-sage">
                    Let&apos;s make this journey yours. A few quick questions
                    (under 2 minutes) and your personalized dashboard will be
                    ready.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setCurrentScreen(steps[0].key)}
                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-burgundy px-7 text-[15px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover sm:w-auto"
                  >
                    Let&apos;s get started
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 1: GOAL + OPTIONAL WHATSAPP CONSENT */}
            {currentScreen === "goal" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[34px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    What&apos;s your{" "}
                    <span className="italic font-normal text-burgundy">
                      main goal?
                    </span>
                  </h1>
                  <p className="mt-2 text-[15px] text-muted-sage">
                    Choose what matters most to you right now.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  {FITNESS_GOALS.map((goal) => {
                    const selected = form.fitnessGoal === goal.value;
                    return (
                      <button
                        key={goal.value}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            fitnessGoal: goal.value,
                          }))
                        }
                        className={`flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 rounded-[12px] border px-4 py-3 text-left transition-all duration-150 ${
                          selected
                            ? "border-soft-sage bg-pale-sage"
                            : "border-neutral-border bg-pure-white hover:bg-soft-mist"
                        }`}
                      >
                        <div>
                          <p className="text-[14.5px] font-semibold text-deep-charcoal">
                            {goal.label}
                          </p>
                          <p className="text-[12.5px] text-muted-sage">
                            {goal.description}
                          </p>
                        </div>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                            selected
                              ? "bg-dark-forest text-pure-white"
                              : "border border-neutral-border bg-pure-white"
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Optional WhatsApp & Consent Preferences (Unchecked by Default) */}
                <div className="rounded-[12px] border border-neutral-border bg-soft-mist/60 p-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-semibold text-deep-charcoal">
                      WhatsApp number (optional · +234)
                    </span>
                    <input
                      type="tel"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="h-11 rounded-[10px] border border-neutral-border bg-pure-white px-3.5 text-[14.5px] text-deep-charcoal focus:border-burgundy focus:outline-none"
                    />
                  </label>
                  <div className="mt-3 flex flex-col gap-2 text-[13px] text-deep-charcoal">
                    <label className="flex cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={whatsappOptIn}
                        onChange={(e) => setWhatsappOptIn(e.target.checked)}
                        className="h-4 w-4 accent-burgundy"
                      />
                      Receive optional WhatsApp coaching reminders
                    </label>
                    <label className="flex cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={emailOptIn}
                        onChange={(e) => setEmailOptIn(e.target.checked)}
                        className="h-4 w-4 accent-burgundy"
                      />
                      Receive optional email reminders
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: BODY DETAILS (OPTIONAL) */}
            {currentScreen === "body" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[34px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    Set your{" "}
                    <span className="italic font-normal text-burgundy">
                      starting point.
                    </span>
                  </h1>
                  <p className="mt-2 text-[15px] text-muted-sage">
                    Completely optional — skip anytime if you prefer. No BMI
                    scores or clinical ratings.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-semibold text-deep-charcoal">
                      Current weight (kg)
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      inputMode="decimal"
                      value={form.startingWeightKg}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          startingWeightKg: e.target.value,
                        }))
                      }
                      placeholder="Optional"
                      className="h-12 rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[15px] focus:border-burgundy focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-semibold text-deep-charcoal">
                      Height (cm)
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      inputMode="decimal"
                      value={form.heightCm}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, heightCm: e.target.value }))
                      }
                      placeholder="Optional"
                      className="h-12 rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[15px] focus:border-burgundy focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 sm:col-span-2">
                    <span className="text-[13px] font-semibold text-deep-charcoal">
                      Waist measurement (cm · optional)
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      inputMode="decimal"
                      value={form.startingWaistCm}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          startingWaistCm: e.target.value,
                        }))
                      }
                      placeholder="Optional"
                      className="h-12 rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[15px] focus:border-burgundy focus:outline-none"
                    />
                  </label>
                </div>

                <p className="inline-flex items-center gap-2 text-[12.5px] text-muted-sage">
                  <ShieldCheck className="h-4 w-4 text-dark-forest" />
                  Stored privately for your personal progress timeline.
                </p>
              </div>
            )}

            {/* STEP 3: EXPERIENCE */}
            {currentScreen === "experience" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[34px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    Where are you{" "}
                    <span className="italic font-normal text-burgundy">
                      starting?
                    </span>
                  </h1>
                  <p className="mt-2 text-[15px] text-muted-sage">
                    There&apos;s no wrong place to begin.
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  {EXPERIENCE_LEVELS.map((lvl) => {
                    const selected = form.trainingExperience === lvl.value;
                    return (
                      <button
                        key={lvl.value}
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            trainingExperience: lvl.value,
                          }))
                        }
                        className={`flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-4 rounded-[12px] border px-4 py-3.5 text-left transition-all ${
                          selected
                            ? "border-soft-sage bg-pale-sage"
                            : "border-neutral-border bg-pure-white hover:bg-soft-mist"
                        }`}
                      >
                        <div>
                          <p className="text-[15px] font-semibold text-deep-charcoal">
                            {lvl.label}
                          </p>
                          <p className="mt-0.5 text-[13px] text-muted-sage">
                            {lvl.description}
                          </p>
                        </div>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                            selected
                              ? "bg-dark-forest text-pure-white"
                              : "border border-neutral-border bg-pure-white"
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 4: ROUTINE (LOCATION + FREQUENCY) */}
            {currentScreen === "training" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[34px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    Make wellness{" "}
                    <span className="italic font-normal text-burgundy">
                      fit your life.
                    </span>
                  </h1>
                  <p className="mt-2 text-[15px] text-muted-sage">
                    Tell us where you train and how many days per week feel
                    realistic.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <span className="text-[13px] font-semibold text-deep-charcoal">
                    Where will you mostly train?
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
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
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              trainingLocation: loc.value,
                            }))
                          }
                          className={`flex min-h-[82px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[12px] border px-3 py-3 text-center transition-all ${
                            selected
                              ? "border-soft-sage bg-pale-sage text-dark-forest"
                              : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span className="text-[13.5px] font-semibold">
                            {loc.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <span className="text-[13px] font-semibold text-deep-charcoal">
                    How many days per week can you train?
                  </span>
                  <div className="grid grid-cols-4 gap-2.5">
                    {TRAINING_FREQUENCIES.map((freq) => {
                      const selected = form.trainingFrequency === freq.value;
                      return (
                        <button
                          key={freq.value}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              trainingFrequency: freq.value,
                            }))
                          }
                          className={`h-12 cursor-pointer rounded-[10px] border text-[14px] font-semibold transition-all ${
                            selected
                              ? "border-burgundy bg-burgundy text-pure-white"
                              : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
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

            {/* STEP 5: OPTIONAL PROGRESS PHOTO */}
            {currentScreen === "photo" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[34px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    Every journey has a{" "}
                    <span className="italic font-normal text-burgundy">
                      starting point.
                    </span>
                  </h1>
                  <p className="mt-2 text-[15px] text-muted-sage">
                    Add an optional private Week 0 photo, or skip and head
                    straight into your dashboard.
                  </p>
                </div>

                {form.startingPhotoKey ? (
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-neutral-border bg-soft-mist">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.startingPhotoKey}
                      alt="Starting progress preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({ ...p, startingPhotoKey: "" }))
                      }
                      className="absolute right-3 top-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-pure-white/95 px-3 text-[12.5px] font-semibold text-danger shadow-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-soft-sage bg-soft-mist/60 px-6 py-10 text-center transition-colors hover:bg-pale-sage/60"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pure-white text-burgundy">
                      <Camera className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[14.5px] font-semibold text-deep-charcoal">
                        Add progress photo (optional)
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-muted-sage">
                        Take a photo or choose from your gallery
                      </p>
                    </div>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />

                <p className="inline-flex items-start gap-2 rounded-xl bg-pale-sage/75 p-3.5 text-[12.5px] text-deep-charcoal">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-dark-forest" />
                  Your progress photos are private and never shared publicly.
                </p>
              </div>
            )}

            {/* COMPLETION SCREEN */}
            {currentScreen === "complete" && (
              <div className="flex flex-col items-center py-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-pale-sage text-dark-forest">
                  <Check className="h-7 w-7" strokeWidth={2.3} />
                </div>
                <h1 className="mt-6 font-serif text-[38px] font-medium leading-tight text-deep-charcoal sm:text-[44px]">
                  You&apos;re ready,{" "}
                  <span className="italic font-normal text-burgundy">
                    {firstName}.
                  </span>
                </h1>
                <p className="mt-2.5 max-w-md text-[15.5px] leading-relaxed text-muted-sage">
                  Your wellness journey starts today. Train at your pace, stay
                  consistent, and celebrate your progress.
                </p>

                <div className="mt-7 w-full rounded-2xl bg-pale-sage p-5 text-left">
                  <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-dark-forest">
                    YOUR PERSONALIZED SETUP
                  </p>
                  <div className="mt-2.5 space-y-1.5 text-[14px] text-deep-charcoal">
                    {form.fitnessGoal && (
                      <p>
                        <strong>Focus:</strong> {form.fitnessGoal}
                      </p>
                    )}
                    {form.trainingFrequency && (
                      <p>
                        <strong>Weekly rhythm:</strong>{" "}
                        {form.trainingFrequency.replace("_", " ")} / week
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    router.push("/app");
                    router.refresh();
                  }}
                  className="mt-8 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-burgundy px-8 text-[15px] font-semibold text-pure-white hover:bg-burgundy-hover"
                >
                  Go to my dashboard
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-[10px] bg-danger-soft px-4 py-3 text-[13.5px] font-medium text-danger"
            >
              {error}
            </p>
          )}
        </div>

        {/* Sticky Bottom Controls (Mobile-Friendly Safe Area) */}
        {activeStepIndex >= 0 && (
          <div className="sticky bottom-0 mx-auto mt-8 flex w-full max-w-[520px] items-center justify-between gap-3 border-t border-neutral-border bg-pure-white/95 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-4 backdrop-blur-sm">
            <button
              type="button"
              disabled={saving}
              onClick={goBack}
              className="inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-[10px] border border-neutral-border px-5 text-[14px] font-semibold text-deep-charcoal hover:bg-soft-mist disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <div className="flex items-center gap-2.5">
              {isOptionalStep && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => advanceFromCurrentStep({ skip: true })}
                  className="h-12 cursor-pointer px-3 text-[13.5px] font-semibold text-muted-sage hover:text-deep-charcoal"
                >
                  Skip
                </button>
              )}
              <button
                type="button"
                disabled={saving || !canContinue}
                onClick={() => advanceFromCurrentStep()}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-[10px] bg-burgundy px-6 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:cursor-not-allowed disabled:opacity-50"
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
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
