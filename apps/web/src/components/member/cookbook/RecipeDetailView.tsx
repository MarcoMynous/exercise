"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChefHat,
  Clock,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Utensils,
  X,
} from "lucide-react";
import type { RecipeItem } from "@/lib/member-data";

interface RecipeDetailViewProps {
  recipe: RecipeItem;
  isUnlocked: boolean;
}

function formatNgn(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

export function RecipeDetailView({
  recipe,
  isUnlocked,
}: RecipeDetailViewProps) {
  const [checkedIngredients, setCheckedIngredients] = useState<Set<number>>(
    new Set()
  );
  const [cookingMode, setCookingMode] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState<
    null | "single" | "full"
  >(null);

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!timerRunning || timerSeconds === null) return;
    if (timerSeconds <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => (prev && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSeconds]);

  const activeStep = recipe.steps[activeStepIndex];

  const openCookingMode = () => {
    setActiveStepIndex(0);
    const firstTimer = recipe.steps[0]?.timerMinutes;
    setTimerSeconds(firstTimer ? firstTimer * 60 : null);
    setTimerRunning(false);
    setCookingMode(true);
  };

  const goToStep = (nextIndex: number) => {
    setActiveStepIndex(nextIndex);
    const stepTimer = recipe.steps[nextIndex]?.timerMinutes;
    setTimerSeconds(stepTimer ? stepTimer * 60 : null);
    setTimerRunning(false);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Back Navigation */}
      <div>
        <Link
          href="/app/cookbook"
          className="inline-flex min-h-[40px] items-center gap-2 text-[14px] font-semibold text-muted-sage transition-colors hover:text-deep-charcoal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Cookbook
        </Link>
      </div>

      {/* Editorial 2-Column Hero */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-soft-mist lg:col-span-6">
          <Image
            src={recipe.image}
            alt={recipe.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 520px"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col gap-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-burgundy">
              {recipe.category}
            </span>
            <span className="text-neutral-border">•</span>
            {recipe.access === "free" ? (
              <span className="text-[12.5px] font-semibold text-dark-forest">
                Free Recipe
              </span>
            ) : isUnlocked ? (
              <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-dark-forest">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold tabular-nums text-burgundy">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {recipe.priceNgn ? formatNgn(recipe.priceNgn) : "Paid"}
              </span>
            )}
          </div>

          <h1 className="font-serif text-[32px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
            {recipe.name}
          </h1>

          <p className="text-[15.5px] leading-relaxed text-muted-sage">
            {recipe.description}
          </p>

          {/* Time & Servings Meta */}
          <div className="flex flex-wrap items-center gap-5 border-y border-neutral-border py-3.5 text-[13.5px] text-deep-charcoal">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-muted-sage" aria-hidden="true" />
              Prep: <strong className="tabular-nums">{recipe.prepMinutes}m</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ChefHat className="h-4 w-4 text-muted-sage" aria-hidden="true" />
              Cook: <strong className="tabular-nums">{recipe.cookMinutes}m</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Utensils className="h-4 w-4 text-muted-sage" aria-hidden="true" />
              Servings: <strong className="tabular-nums">{recipe.servings}</strong>
            </span>
          </div>

          {/* Pale Sage Nutrition Strip */}
          <div className="grid grid-cols-4 gap-2 rounded-[14px] bg-pale-sage p-4 text-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[1px] text-muted-sage">
                Calories
              </p>
              <p className="mt-1 font-serif text-[22px] font-semibold tabular-nums text-deep-charcoal">
                {recipe.calories}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[1px] text-muted-sage">
                Protein
              </p>
              <p className="mt-1 font-serif text-[22px] font-semibold tabular-nums text-deep-charcoal">
                {recipe.proteinG}g
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[1px] text-muted-sage">
                Carbs
              </p>
              <p className="mt-1 font-serif text-[22px] font-semibold tabular-nums text-deep-charcoal">
                {recipe.carbsG}g
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[1px] text-muted-sage">
                Fat
              </p>
              <p className="mt-1 font-serif text-[22px] font-semibold tabular-nums text-deep-charcoal">
                {recipe.fatG}g
              </p>
            </div>
          </div>

          {isUnlocked && recipe.steps.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={openCookingMode}
                className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-burgundy px-6 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
              >
                <ChefHat className="h-4 w-4" aria-hidden="true" />
                Start Cooking Mode
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Protected Content vs. Locked Purchase Gate */}
      {isUnlocked ? (
        <section className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Ingredients Checklist */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif text-[26px] font-medium text-deep-charcoal">
                Ingredients
              </h2>
              <span className="text-[12.5px] text-muted-sage tabular-nums">
                {checkedIngredients.size}/{recipe.ingredients.length} collected
              </span>
            </div>
            <ul className="divide-y divide-neutral-border rounded-[14px] border border-neutral-border bg-pure-white">
              {recipe.ingredients.map((item, idx) => {
                const checked = checkedIngredients.has(idx);
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => toggleIngredient(idx)}
                      className="flex min-h-[48px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-soft-mist/60"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
                          checked
                            ? "border-dark-forest bg-dark-forest text-pure-white"
                            : "border-soft-sage bg-pure-white"
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span
                        className={`text-[14.5px] leading-snug ${
                          checked
                            ? "text-muted-sage line-through"
                            : "text-deep-charcoal"
                        }`}
                      >
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Numbered Instructions + Creator Note */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <h2 className="font-serif text-[26px] font-medium text-deep-charcoal">
              Preparation
            </h2>
            <ol className="flex flex-col gap-5">
              {recipe.steps.map((step, idx) => (
                <li
                  key={step.title}
                  className="flex gap-4 rounded-[14px] border border-neutral-border bg-pure-white p-5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pale-sage text-[13px] font-semibold tabular-nums text-dark-forest">
                    {idx + 1}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-[15.5px] font-semibold text-deep-charcoal">
                        {step.title}
                      </h3>
                      {step.timerMinutes && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-soft-mist px-2.5 py-0.5 text-[12px] font-medium text-muted-sage">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {step.timerMinutes} min
                        </span>
                      )}
                    </div>
                    <p className="text-[14.5px] leading-relaxed text-muted-sage">
                      {step.instruction}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {recipe.coachNote && (
              <div className="rounded-[14px] bg-soft-mist p-5">
                <p className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                  CREATOR&apos;S NOTE
                </p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-deep-charcoal">
                  {recipe.coachNote}
                </p>
              </div>
            )}
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="unlock-recipe-heading"
          className="rounded-[16px] border border-neutral-border bg-pale-sage/60 p-6 sm:p-8"
        >
          <div className="mx-auto flex max-w-xl flex-col items-center gap-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-burgundy-tint text-burgundy">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2
                id="unlock-recipe-heading"
                className="font-serif text-[28px] font-medium text-deep-charcoal"
              >
                Unlock this recipe
              </h2>
              <p className="text-[14.5px] leading-relaxed text-muted-sage">
                Get full access to the exact ingredients list, step-by-step
                instructions, creator tips, and distraction-free Cooking Mode.
              </p>
            </div>

            <p className="font-serif text-[30px] font-semibold tabular-nums text-burgundy">
              {recipe.priceNgn ? formatNgn(recipe.priceNgn) : formatNgn(3000)}
            </p>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={() => setCheckoutNotice("single")}
                className="inline-flex h-12 items-center justify-center rounded-[10px] bg-burgundy px-7 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
              >
                Unlock Recipe
              </button>
              <button
                type="button"
                onClick={() => setCheckoutNotice("full")}
                className="inline-flex h-12 items-center justify-center rounded-[10px] border border-neutral-border bg-pure-white px-6 text-[14px] font-semibold text-deep-charcoal transition-colors hover:bg-soft-mist"
              >
                Explore Full Cookbook
              </button>
            </div>

            {checkoutNotice && (
              <div className="mt-2 w-full rounded-[12px] border border-neutral-border bg-pure-white p-4 text-left text-[13.5px] text-deep-charcoal">
                <p className="font-semibold text-burgundy">
                  {checkoutNotice === "single"
                    ? `Individual Recipe Unlock — ${
                        recipe.priceNgn
                          ? formatNgn(recipe.priceNgn)
                          : formatNgn(3000)
                      }`
                    : `Full Cookbook Collection (50+ Recipes) — ${formatNgn(
                        15000
                      )} one-time`}
                </p>
                <p className="mt-1 text-muted-sage">
                  Paystack checkout will open here as soon as live Paystack keys
                  are configured. Your ingredients and steps remain protected
                  until payment is verified.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Distraction-Free Cooking Mode Overlay */}
      {cookingMode && activeStep && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-pure-white p-6 sm:p-10"
          role="dialog"
          aria-modal="true"
          aria-label="Cooking Mode"
        >
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between border-b border-neutral-border pb-4">
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                COOKING MODE · STEP {activeStepIndex + 1} OF{" "}
                {recipe.steps.length}
              </p>
              <p className="font-serif text-[22px] font-medium text-deep-charcoal">
                {recipe.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCookingMode(false);
                setTimerRunning(false);
              }}
              aria-label="Exit cooking mode"
              className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-neutral-border text-deep-charcoal hover:bg-soft-mist"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 py-8">
            <h2 className="font-serif text-[32px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
              {activeStep.title}
            </h2>
            <p className="text-[18px] leading-relaxed text-deep-charcoal/85 sm:text-[21px]">
              {activeStep.instruction}
            </p>

            {timerSeconds !== null && (
              <div className="mt-2 flex flex-wrap items-center gap-4 rounded-[14px] bg-pale-sage p-5">
                <div>
                  <p className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
                    STEP TIMER
                  </p>
                  <p className="font-serif text-[34px] font-semibold tabular-nums text-deep-charcoal">
                    {formatTimer(timerSeconds)}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-burgundy px-5 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover"
                  >
                    {timerRunning ? (
                      <>
                        <Pause className="h-4 w-4" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" /> Start
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerSeconds((activeStep.timerMinutes ?? 1) * 60);
                    }}
                    aria-label="Reset timer"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-neutral-border bg-pure-white text-deep-charcoal hover:bg-soft-mist"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 border-t border-neutral-border pt-5">
            <button
              type="button"
              disabled={activeStepIndex === 0}
              onClick={() => goToStep(activeStepIndex - 1)}
              className="inline-flex h-12 items-center justify-center rounded-[10px] border border-neutral-border px-6 text-[14px] font-semibold text-deep-charcoal hover:bg-soft-mist disabled:opacity-40"
            >
              Previous
            </button>

            {activeStepIndex < recipe.steps.length - 1 ? (
              <button
                type="button"
                onClick={() => goToStep(activeStepIndex + 1)}
                className="inline-flex h-12 items-center justify-center rounded-[10px] bg-burgundy px-7 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover"
              >
                Next Step
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCookingMode(false);
                  setTimerRunning(false);
                }}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-dark-forest px-7 text-[14px] font-semibold text-pure-white hover:opacity-95"
              >
                <Check className="h-4 w-4" />
                Finish Cooking
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
