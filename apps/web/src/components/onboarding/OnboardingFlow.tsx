"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Globe,
  Home,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { BRAND } from "@/lib/landing-data";
import {
  ACTIVITY_LEVELS,
  CUISINE_PREFERENCES,
  DIETARY_PREFERENCES,
  EXPERIENCE_LEVELS,
  FOCUS_AREAS,
  GENDER_OPTIONS,
  LOCATION_COUNTRIES,
  TRAINING_LOCATIONS,
  WEIGHT_LOSS_GOAL,
  getAssessmentSteps,
  type OnboardingData,
  type OnboardingStepKey,
} from "@/lib/onboarding";

interface OnboardingFlowProps {
  firstName: string;
  initialData: OnboardingData;
}

export function OnboardingFlow({
  firstName,
  initialData,
}: OnboardingFlowProps) {
  const router = useRouter();
  const steps = getAssessmentSteps();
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
  const [form, setForm] = useState<OnboardingData>({
    ...initialData,
    fitnessGoal: initialData.fitnessGoal || WEIGHT_LOSS_GOAL.value,
  });
  const [noInjuries, setNoInjuries] = useState(
    !initialData.injuriesNotes || initialData.injuriesNotes === "None"
  );
  const [noAllergies, setNoAllergies] = useState(
    !initialData.foodAllergies || initialData.foodAllergies === "None"
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeStepIndex = steps.findIndex((s) => s.key === currentScreen);
  const progressPercent =
    currentScreen === "welcome"
      ? 0
      : currentScreen === "complete"
        ? 100
        : Math.round(((activeStepIndex + 1) / totalSteps) * 100);

  function toggleFocusArea(area: string) {
    setForm((prev) => {
      const exists = prev.focusAreas.includes(area);
      return {
        ...prev,
        focusAreas: exists
          ? prev.focusAreas.filter((item) => item !== area)
          : [...prev.focusAreas, area],
      };
    });
  }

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

  async function advanceFromCurrentStep() {
    const isLastQuestion = activeStepIndex === totalSteps - 1;
    const nextStepNumber = activeStepIndex + 1;

    const payload: Partial<OnboardingData> & { complete?: boolean } = {
      lastCompletedStep: nextStepNumber,
    };

    if (currentScreen === "goal_focus") {
      payload.fitnessGoal = WEIGHT_LOSS_GOAL.value;
      payload.focusAreas = form.focusAreas;
    } else if (currentScreen === "about_you") {
      payload.age = form.age;
      payload.gender = form.gender;
      payload.startingWeightKg = form.startingWeightKg;
      payload.heightCm = form.heightCm;
    } else if (currentScreen === "activity_experience") {
      payload.activityLevel = form.activityLevel;
      payload.trainingExperience = form.trainingExperience;
    } else if (currentScreen === "training_style") {
      payload.trainingLocation = form.trainingLocation;
    } else if (currentScreen === "health_allergies") {
      payload.injuriesNotes = noInjuries
        ? "None"
        : form.injuriesNotes.trim() || "None";
      payload.foodAllergies = noAllergies
        ? "None"
        : form.foodAllergies.trim() || "None";
    } else if (currentScreen === "location_food") {
      payload.locationCountry = form.locationCountry;
      payload.cuisinePreference = form.cuisinePreference;
      payload.dietaryPreference = form.dietaryPreference;
    }

    if (isLastQuestion) {
      payload.complete = true;
    }

    const ok = await saveProgress(payload);
    if (!ok) return;

    if (isLastQuestion) {
      router.push("/app/choose-program");
      router.refresh();
    } else {
      setCurrentScreen(steps[activeStepIndex + 1].key);
    }
  }

  const canContinue = (() => {
    if (currentScreen === "goal_focus") return form.focusAreas.length > 0;
    if (currentScreen === "about_you") {
      return Boolean(
        form.age && form.gender && form.startingWeightKg && form.heightCm
      );
    }
    if (currentScreen === "activity_experience") {
      return Boolean(form.activityLevel && form.trainingExperience);
    }
    if (currentScreen === "training_style") {
      return Boolean(form.trainingLocation);
    }
    if (currentScreen === "location_food") {
      return Boolean(form.locationCountry && form.cuisinePreference);
    }
    return true;
  })();

  return (
    <div className="flex min-h-dvh flex-col bg-pure-white text-deep-charcoal lg:flex-row">
      {/* Persistent Desktop Left Pale Sage Progress Sidebar */}
      <aside className="hidden lg:flex lg:w-[34%] lg:max-w-[440px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-neutral-border lg:bg-pale-sage lg:p-10">
        <div>
          <p className="font-serif text-[26px] font-semibold tracking-[0.02em] text-burgundy">
            {BRAND.name}.
          </p>

          <h2 className="mt-10 font-serif text-[34px] font-medium leading-[1.12] text-deep-charcoal">
            Your personal{" "}
            <span className="italic font-normal text-burgundy">
              assessment.
            </span>
          </h2>
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted-sage">
            Used to match your workout level and tailor your meals to where you
            live.
          </p>

          <ol className="mt-9 flex flex-col gap-4.5">
            {steps.map((step, idx) => {
              const isCompleted =
                activeStepIndex >= 0 && idx < activeStepIndex;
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
          Built around your body, your pace, and your lifestyle.
        </p>
      </aside>

      {/* Mobile Compact Sticky Top Progress Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-border bg-pure-white/95 px-5 py-4 backdrop-blur-sm lg:hidden">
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
      <main className="flex flex-1 flex-col justify-between px-5 py-7 sm:px-10 lg:px-16 lg:py-12">
        <div className="mx-auto flex w-full max-w-[560px] flex-1 flex-col justify-center">
          {activeStepIndex >= 0 && (
            <div className="mb-7 hidden lg:block">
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

          <div key={currentScreen} className="animate-editorial-up">
            {/* WELCOME */}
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
                    FITNESS ASSESSMENT
                  </p>
                  <h1 className="mt-2 font-serif text-[38px] font-medium leading-[1.08] text-deep-charcoal sm:text-[46px]">
                    Welcome,{" "}
                    <span className="italic font-normal text-burgundy">
                      {firstName}.
                    </span>
                  </h1>
                  <p className="mt-3 text-[15.5px] leading-[1.65] text-muted-sage">
                    Answer a few quick questions (about 2 minutes) so we can
                    personalize your workout level, meal plan, and grocery list
                    to your body and where you live.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setCurrentScreen(steps[0].key)}
                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-burgundy px-7 text-[15px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover sm:w-auto"
                  >
                    Start assessment
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 1: GOAL & FOCUS AREAS */}
            {currentScreen === "goal_focus" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[32px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    What&apos;s your{" "}
                    <span className="italic font-normal text-burgundy">
                      fitness goal?
                    </span>
                  </h1>
                  <p className="mt-2 text-[14.5px] text-muted-sage">
                    Your program is designed around sustainable, confident fat
                    loss.
                  </p>
                </div>

                {/* Weight Loss Primary Goal Card */}
                <div className="flex items-start justify-between gap-4 rounded-[14px] border border-soft-sage bg-pale-sage p-4.5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-dark-forest">
                      PRIMARY GOAL
                    </p>
                    <p className="mt-1 text-[16px] font-semibold text-deep-charcoal">
                      {WEIGHT_LOSS_GOAL.label}
                    </p>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-muted-sage">
                      {WEIGHT_LOSS_GOAL.description}
                    </p>
                  </div>
                  <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-dark-forest text-pure-white">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                </div>

                {/* Focus Areas Multi-Select */}
                <div>
                  <p className="text-[14px] font-semibold text-deep-charcoal">
                    Which areas would you particularly like to focus on?
                  </p>
                  <p className="mt-0.5 text-[13px] text-muted-sage">
                    Select one or more areas.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {FOCUS_AREAS.map((area) => {
                      const selected = form.focusAreas.includes(area);
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => toggleFocusArea(area)}
                          className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[13.5px] font-semibold transition-all ${
                            selected
                              ? "border-burgundy bg-burgundy text-pure-white"
                              : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" />}
                          {area}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: TELL US A LITTLE ABOUT YOURSELF */}
            {currentScreen === "about_you" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[32px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    Tell us a little{" "}
                    <span className="italic font-normal text-burgundy">
                      about yourself.
                    </span>
                  </h1>
                  <p className="mt-2 text-[14.5px] text-muted-sage">
                    Used to personalize your meal portions and set your Week 0
                    baseline.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-semibold text-deep-charcoal">
                    Gender
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {GENDER_OPTIONS.map((opt) => {
                      const selected = form.gender === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({ ...p, gender: opt.value }))
                          }
                          className={`min-h-[46px] cursor-pointer rounded-[10px] border px-3 text-[13.5px] font-semibold transition-all ${
                            selected
                              ? "border-burgundy bg-burgundy text-pure-white"
                              : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-semibold text-deep-charcoal">
                      Age
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={14}
                      max={100}
                      value={form.age}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, age: e.target.value }))
                      }
                      placeholder="e.g. 28"
                      className="h-12 rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[15px] focus:border-burgundy focus:outline-none"
                    />
                  </label>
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
                      placeholder="e.g. 72"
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
                      placeholder="e.g. 166"
                      className="h-12 rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[15px] focus:border-burgundy focus:outline-none"
                    />
                  </label>
                </div>

                <p className="inline-flex items-center gap-2 text-[12.5px] text-muted-sage">
                  <ShieldCheck className="h-4 w-4 text-dark-forest" />
                  Stored privately — never shared publicly. No BMI labels.
                </p>
              </div>
            )}

            {/* STEP 3: ACTIVITY LEVEL + FITNESS EXPERIENCE */}
            {currentScreen === "activity_experience" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[32px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    Activity &amp;{" "}
                    <span className="italic font-normal text-burgundy">
                      experience.
                    </span>
                  </h1>
                  <p className="mt-2 text-[14.5px] text-muted-sage">
                    Your experience level selects the exact coach-authored
                    workout guide for you.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-semibold text-deep-charcoal">
                    What best describes your current activity level?
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ACTIVITY_LEVELS.map((lvl) => {
                      const selected = form.activityLevel === lvl.value;
                      return (
                        <button
                          key={lvl.value}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              activityLevel: lvl.value,
                            }))
                          }
                          className={`flex min-h-[62px] cursor-pointer flex-col justify-center rounded-[12px] border px-4 py-2.5 text-left transition-all ${
                            selected
                              ? "border-soft-sage bg-pale-sage"
                              : "border-neutral-border bg-pure-white hover:bg-soft-mist"
                          }`}
                        >
                          <span className="text-[14px] font-semibold text-deep-charcoal">
                            {lvl.label}
                          </span>
                          <span className="text-[12px] text-muted-sage">
                            {lvl.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-semibold text-deep-charcoal">
                    How would you describe your fitness experience?
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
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
                          className={`flex min-h-[76px] cursor-pointer flex-col items-center justify-center rounded-[12px] border px-3 py-3 text-center transition-all ${
                            selected
                              ? "border-burgundy bg-burgundy text-pure-white"
                              : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                          }`}
                        >
                          <span className="text-[14.5px] font-semibold">
                            {lvl.label}
                          </span>
                          <span
                            className={`mt-0.5 text-[11px] ${
                              selected ? "text-pure-white/85" : "text-muted-sage"
                            }`}
                          >
                            Level {lvl.number}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: PREFERRED TRAINING TYPE */}
            {currentScreen === "training_style" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[32px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    What type of training{" "}
                    <span className="italic font-normal text-burgundy">
                      do you prefer?
                    </span>
                  </h1>
                  <p className="mt-2 text-[14.5px] text-muted-sage">
                    Helps your coach understand your training environment.
                  </p>
                </div>

                <div className="flex flex-col gap-3">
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
                        className={`flex min-h-[72px] w-full cursor-pointer items-center justify-between gap-4 rounded-[12px] border px-4 py-3.5 text-left transition-all ${
                          selected
                            ? "border-soft-sage bg-pale-sage"
                            : "border-neutral-border bg-pure-white hover:bg-soft-mist"
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                              selected
                                ? "bg-dark-forest text-pure-white"
                                : "bg-soft-mist text-deep-charcoal"
                            }`}
                          >
                            <Icon className="h-4.5 w-4.5" />
                          </span>
                          <div>
                            <p className="text-[15px] font-semibold text-deep-charcoal">
                              {loc.label}
                            </p>
                            <p className="text-[13px] text-muted-sage">
                              {loc.description}
                            </p>
                          </div>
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

            {/* STEP 5: INJURIES & FOOD ALLERGIES */}
            {currentScreen === "health_allergies" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[32px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    Injuries &amp;{" "}
                    <span className="italic font-normal text-burgundy">
                      food allergies.
                    </span>
                  </h1>
                  <p className="mt-2 text-[14.5px] text-muted-sage">
                    Anything we should know so your workouts and meal plan stay
                    safe and comfortable.
                  </p>
                </div>

                {/* Injuries */}
                <div className="flex flex-col gap-2.5 rounded-[14px] border border-neutral-border bg-pure-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-deep-charcoal">
                      Any injuries or physical limitations?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNoInjuries((v) => !v);
                        if (!noInjuries) {
                          setForm((p) => ({ ...p, injuriesNotes: "" }));
                        }
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                        noInjuries
                          ? "bg-pale-sage text-dark-forest"
                          : "bg-soft-mist text-muted-sage"
                      }`}
                    >
                      {noInjuries ? "✓ None" : "Mark as None"}
                    </button>
                  </div>
                  {!noInjuries && (
                    <textarea
                      rows={2}
                      value={form.injuriesNotes}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          injuriesNotes: e.target.value,
                        }))
                      }
                      placeholder="e.g. Mild knee discomfort on deep squats, lower back sensitivity..."
                      className="w-full rounded-[10px] border border-neutral-border bg-soft-mist/40 px-3.5 py-2.5 text-[14px] focus:border-burgundy focus:outline-none"
                    />
                  )}
                </div>

                {/* Food Allergies */}
                <div className="flex flex-col gap-2.5 rounded-[14px] border border-neutral-border bg-pure-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-deep-charcoal">
                      Any food-related allergies?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNoAllergies((v) => !v);
                        if (!noAllergies) {
                          setForm((p) => ({ ...p, foodAllergies: "" }));
                        }
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                        noAllergies
                          ? "bg-pale-sage text-dark-forest"
                          : "bg-soft-mist text-muted-sage"
                      }`}
                    >
                      {noAllergies ? "✓ None" : "Mark as None"}
                    </button>
                  </div>
                  {!noAllergies && (
                    <textarea
                      rows={2}
                      value={form.foodAllergies}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          foodAllergies: e.target.value,
                        }))
                      }
                      placeholder="e.g. Peanuts, shellfish, dairy, eggs..."
                      className="w-full rounded-[10px] border border-neutral-border bg-soft-mist/40 px-3.5 py-2.5 text-[14px] focus:border-burgundy focus:outline-none"
                    />
                  )}
                </div>
              </div>
            )}

            {/* STEP 6: LOCATION & FOOD STYLE (FOR GLOBAL AI MEAL PLANNER) */}
            {currentScreen === "location_food" && (
              <div className="flex flex-col gap-6">
                <div>
                  <h1 className="font-serif text-[32px] font-medium leading-[1.1] text-deep-charcoal sm:text-[40px]">
                    Location &amp;{" "}
                    <span className="italic font-normal text-burgundy">
                      food style.
                    </span>
                  </h1>
                  <p className="mt-2 text-[14.5px] text-muted-sage">
                    So your meal plan and grocery list use ingredients that are
                    easy to find where you live.
                  </p>
                </div>

                {/* Country / Region */}
                <div className="flex flex-col gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-deep-charcoal">
                    <Globe className="h-3.5 w-3.5 text-burgundy" />
                    Where are you currently based?
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {LOCATION_COUNTRIES.map((country) => {
                      const selected = form.locationCountry === country;
                      return (
                        <button
                          key={country}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({ ...p, locationCountry: country }))
                          }
                          className={`min-h-[40px] cursor-pointer rounded-full border px-3.5 text-[13px] font-semibold transition-all ${
                            selected
                              ? "border-burgundy bg-burgundy text-pure-white"
                              : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                          }`}
                        >
                          {country}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cuisine Style */}
                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-semibold text-deep-charcoal">
                    What kind of meals do you enjoy most?
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {CUISINE_PREFERENCES.map((c) => {
                      const selected = form.cuisinePreference === c.value;
                      return (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({ ...p, cuisinePreference: c.value }))
                          }
                          className={`flex min-h-[68px] cursor-pointer flex-col justify-center rounded-[12px] border px-3.5 py-2.5 text-left transition-all ${
                            selected
                              ? "border-soft-sage bg-pale-sage"
                              : "border-neutral-border bg-pure-white hover:bg-soft-mist"
                          }`}
                        >
                          <span className="text-[13.5px] font-semibold text-deep-charcoal">
                            {c.label}
                          </span>
                          <span className="mt-0.5 text-[11.5px] leading-snug text-muted-sage">
                            {c.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dietary Preference */}
                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-semibold text-deep-charcoal">
                    Dietary preference (optional)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {DIETARY_PREFERENCES.map((diet) => {
                      const selected = form.dietaryPreference === diet;
                      return (
                        <button
                          key={diet}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({ ...p, dietaryPreference: diet }))
                          }
                          className={`min-h-[38px] cursor-pointer rounded-full border px-3.5 text-[12.5px] font-semibold transition-all ${
                            selected
                              ? "border-dark-forest bg-dark-forest text-pure-white"
                              : "border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                          }`}
                        >
                          {diet}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-danger/25 bg-danger/5 px-4 py-3 text-[13.5px] font-medium text-danger"
            >
              {error}
            </p>
          )}
        </div>

        {/* Sticky Bottom Navigation Bar for Question Steps */}
        {activeStepIndex >= 0 && (
          <div className="mx-auto mt-8 flex w-full max-w-[560px] items-center justify-between gap-3 border-t border-neutral-border pt-5">
            <button
              type="button"
              onClick={goBack}
              disabled={saving}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[14px] font-semibold text-deep-charcoal transition-colors hover:bg-soft-mist disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <button
              type="button"
              disabled={!canContinue || saving}
              onClick={advanceFromCurrentStep}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-burgundy px-6 text-[14.5px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : activeStepIndex === totalSteps - 1 ? (
                <>
                  Finish assessment
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
