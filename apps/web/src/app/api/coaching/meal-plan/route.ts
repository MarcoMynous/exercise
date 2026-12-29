import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { coachingMealPlans, db, eq, memberProfiles, recipes } from "@atelier/db";
import { auth } from "@/lib/auth";
import { generatePersonalizedMealPlan } from "@/lib/meal-plan-generator";

export async function POST() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const [[profile], publishedRecipes] = await Promise.all([
    db
      .select()
      .from(memberProfiles)
      .where(eq(memberProfiles.userId, userId))
      .limit(1),
    db
      .select({
        slug: recipes.slug,
        title: recipes.name,
        priceNgn: recipes.priceNgn,
      })
      .from(recipes)
      .where(eq(recipes.status, "published")),
  ]);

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
      focusAreas: Array.isArray(profile?.focusAreas) ? profile.focusAreas : [],
      foodAllergies: profile?.foodAllergies ?? null,
      locationCountry: profile?.locationCountry ?? "Nigeria",
      cuisinePreference: profile?.cuisinePreference ?? "mixed",
      dietaryPreference: profile?.dietaryPreference ?? "No restrictions",
    },
    publishedRecipes
  );

  const now = new Date();
  const [saved] = await db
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
        source: generated.source,
        locationCountry: profile?.locationCountry ?? "Nigeria",
        cuisinePreference: profile?.cuisinePreference ?? "mixed",
        dailyCalorieTarget: generated.dailyCalorieTarget,
        dailyProteinGrams: generated.dailyProteinGrams,
        planSummary: generated.planSummary,
        days: generated.days,
        groceryList: generated.groceryList,
        updatedAt: now,
      },
    })
    .returning();

  return NextResponse.json({ ok: true, mealPlan: saved });
}
