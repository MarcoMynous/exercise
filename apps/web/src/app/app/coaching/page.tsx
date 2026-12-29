import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  coachingExerciseCompletions,
  coachingMealPlans,
  db,
  desc,
  eq,
  memberProfiles,
  progressMetrics,
  recipes,
  user,
} from "@atelier/db";
import { auth } from "@/lib/auth";
import { BRAND } from "@/lib/landing-data";
import { normalizeExperienceLevel } from "@/lib/onboarding";
import { getCoachingGuideForLevel } from "@/lib/coaching-guides";
import { generatePersonalizedMealPlan } from "@/lib/meal-plan-generator";
import { PersonalCoachingHub } from "@/components/member/coaching/PersonalCoachingHub";

export const metadata: Metadata = {
  title: `Personal Coaching — ${BRAND.name}`,
  description:
    "Your personalized 4-pillar coaching hub: Workout Guide, AI Meal Guide & Grocery List, Progress, and Weekly Check-in.",
};

export default async function PersonalCoachingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const userId = session.user.id;

  const [
    [dbUser],
    [profile],
    completions,
    [existingMealPlan],
    recentCheckIns,
    publishedRecipes,
  ] = await Promise.all([
    db
      .select({ name: user.name, email: user.email })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1),
    db
      .select()
      .from(memberProfiles)
      .where(eq(memberProfiles.userId, userId))
      .limit(1),
    db
      .select({
        exerciseId: coachingExerciseCompletions.exerciseId,
        weekNumber: coachingExerciseCompletions.weekNumber,
        dayKey: coachingExerciseCompletions.dayKey,
      })
      .from(coachingExerciseCompletions)
      .where(eq(coachingExerciseCompletions.userId, userId)),
    db
      .select()
      .from(coachingMealPlans)
      .where(eq(coachingMealPlans.userId, userId))
      .limit(1),
    db
      .select({
        id: progressMetrics.id,
        weekNumber: progressMetrics.weekNumber,
        weightKg: progressMetrics.weightKg,
        waistCm: progressMetrics.waistCm,
        notes: progressMetrics.notes,
        recordedAt: progressMetrics.recordedAt,
      })
      .from(progressMetrics)
      .where(eq(progressMetrics.userId, userId))
      .orderBy(desc(progressMetrics.recordedAt))
      .limit(5),
    db
      .select({
        slug: recipes.slug,
        title: recipes.name,
        priceNgn: recipes.priceNgn,
      })
      .from(recipes)
      .where(eq(recipes.status, "published")),
  ]);

  const level = normalizeExperienceLevel(profile?.trainingExperience);
  const guide = getCoachingGuideForLevel(level);

  // Auto-generate and persist an initial personalized meal plan on first visit
  let mealPlan = existingMealPlan;
  if (!mealPlan) {
    const generated = await generatePersonalizedMealPlan(
      {
        age: profile?.age ?? null,
        gender: profile?.gender ?? null,
        weightKg: profile?.startingWeightKg
          ? Number(profile.startingWeightKg)
          : null,
        heightCm: profile?.heightCm ? Number(profile.heightCm) : null,
        activityLevel: profile?.activityLevel ?? null,
        fitnessGoal: profile?.fitnessGoal ?? "Weight Loss",
        focusAreas: Array.isArray(profile?.focusAreas)
          ? profile.focusAreas
          : [],
        foodAllergies: profile?.foodAllergies ?? null,
        locationCountry: profile?.locationCountry ?? "Nigeria",
        cuisinePreference: profile?.cuisinePreference ?? "mixed",
        dietaryPreference: profile?.dietaryPreference ?? "No restrictions",
      },
      publishedRecipes
    );

    const now = new Date();
    const [inserted] = await db
      .insert(coachingMealPlans)
      .values({
        userId,
        source: generated.source,
        locationCountry: profile?.locationCountry ?? "Nigeria",
        cuisinePreference: profile?.cuisinePreference ?? "mixed",
        dailyCalorieTarget: generated.dailyCalorieTarget,
        dailyProteinGrams: generated.dailyProteinGrams,
        planSummary: generated.planSummary,
        days: generated.days,
        groceryList: generated.groceryList,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: coachingMealPlans.userId,
        set: {
          updatedAt: now,
        },
      })
      .returning();

    mealPlan = inserted;
  }

  const firstName =
    dbUser?.name?.trim().split(" ")[0] ||
    session.user.email.split("@")[0] ||
    "Member";

  return (
    <PersonalCoachingHub
      firstName={firstName}
      guide={guide}
      initialCompletedExerciseIds={completions.map((c) => c.exerciseId)}
      initialMealPlan={
        mealPlan
          ? {
              source: mealPlan.source,
              locationCountry: mealPlan.locationCountry ?? "Nigeria",
              cuisinePreference: mealPlan.cuisinePreference ?? "mixed",
              dailyCalorieTarget: mealPlan.dailyCalorieTarget,
              dailyProteinGrams: mealPlan.dailyProteinGrams,
              planSummary: mealPlan.planSummary,
              days: mealPlan.days ?? [],
              groceryList: mealPlan.groceryList ?? [],
            }
          : null
      }
      profileSummary={{
        locationCountry: profile?.locationCountry ?? "Nigeria",
        foodAllergies: profile?.foodAllergies ?? "None",
        dietaryPreference: profile?.dietaryPreference ?? "No restrictions",
        focusAreas: Array.isArray(profile?.focusAreas)
          ? profile.focusAreas
          : [],
        startingWeightKg: profile?.startingWeightKg ?? null,
      }}
      recentCheckIns={recentCheckIns.map((c) => ({
        id: c.id,
        weekNumber: c.weekNumber,
        weightKg: c.weightKg,
        waistCm: c.waistCm,
        notes: c.notes,
        recordedAt: c.recordedAt.toISOString(),
      }))}
    />
  );
}
