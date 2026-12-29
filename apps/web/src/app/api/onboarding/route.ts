import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { and, db, eq, memberProfiles, progressMetrics, user } from "@atelier/db";
import { auth } from "@/lib/auth";

const numericStringSchema = z
  .string()
  .trim()
  .refine(
    (v) =>
      v === "" || (!Number.isNaN(Number(v)) && Number(v) > 0 && Number(v) < 500),
    {
      message: "Please enter a valid positive number",
    }
  )
  .optional();

const ageStringSchema = z
  .string()
  .trim()
  .refine(
    (v) =>
      v === "" ||
      (Number.isInteger(Number(v)) && Number(v) >= 14 && Number(v) <= 100),
    {
      message: "Please enter a valid age",
    }
  )
  .optional();

const onboardingPayloadSchema = z.object({
  fitnessGoal: z.string().trim().max(120).optional(),
  focusAreas: z.array(z.string().trim().max(60)).max(12).optional(),
  age: ageStringSchema,
  gender: z.enum(["female", "male", "prefer_not_to_say", ""]).optional(),
  startingWeightKg: numericStringSchema,
  heightCm: numericStringSchema,
  activityLevel: z
    .enum([
      "sedentary",
      "lightly_active",
      "moderately_active",
      "very_active",
      "",
    ])
    .optional(),
  trainingExperience: z
    .enum(["beginner", "intermediate", "advanced", "experienced", ""])
    .optional(),
  trainingLocation: z.enum(["gym", "home", "both", ""]).optional(),
  injuriesNotes: z.string().trim().max(600).optional(),
  foodAllergies: z.string().trim().max(600).optional(),
  locationCountry: z.string().trim().max(80).optional(),
  cuisinePreference: z
    .enum(["nigerian", "western", "mixed", "mediterranean", ""])
    .optional(),
  dietaryPreference: z.string().trim().max(60).optional(),
  whatsappNumber: z.string().trim().max(30).optional(),
  whatsappOptIn: z.boolean().optional(),
  emailRemindersOptIn: z.boolean().optional(),
  lastCompletedStep: z.number().int().min(0).max(8).optional(),
  complete: z.boolean().optional(),
});

function activityToFrequency(activity?: string): string | undefined {
  switch (activity) {
    case "sedentary":
      return "2_days";
    case "lightly_active":
      return "2_days";
    case "moderately_active":
      return "4_days";
    case "very_active":
      return "5_plus";
    default:
      return undefined;
  }
}

export async function PATCH(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = onboardingPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid onboarding data" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const userId = session.user.id;
  const now = new Date();

  const updateFields: Partial<typeof memberProfiles.$inferInsert> = {
    updatedAt: now,
  };

  if (data.fitnessGoal !== undefined) {
    updateFields.fitnessGoal = data.fitnessGoal || "Weight Loss";
  }
  if (data.focusAreas !== undefined) {
    updateFields.focusAreas = data.focusAreas;
  }
  if (data.age !== undefined) {
    updateFields.age = data.age ? Number(data.age) : null;
  }
  if (data.gender !== undefined) {
    updateFields.gender = data.gender || null;
  }
  if (data.startingWeightKg !== undefined) {
    updateFields.startingWeightKg = data.startingWeightKg || null;
  }
  if (data.heightCm !== undefined) {
    updateFields.heightCm = data.heightCm || null;
  }
  if (data.activityLevel !== undefined) {
    updateFields.activityLevel = data.activityLevel || null;
    const mappedFreq = activityToFrequency(data.activityLevel);
    if (mappedFreq) {
      updateFields.trainingFrequency = mappedFreq;
    }
  }
  if (data.trainingExperience !== undefined) {
    updateFields.trainingExperience = data.trainingExperience || null;
  }
  if (data.trainingLocation !== undefined) {
    updateFields.trainingLocation = data.trainingLocation || null;
  }
  if (data.injuriesNotes !== undefined) {
    updateFields.injuriesNotes = data.injuriesNotes || null;
  }
  if (data.foodAllergies !== undefined) {
    updateFields.foodAllergies = data.foodAllergies || null;
  }
  if (data.locationCountry !== undefined) {
    updateFields.locationCountry = data.locationCountry || null;
  }
  if (data.cuisinePreference !== undefined) {
    updateFields.cuisinePreference = data.cuisinePreference || null;
  }
  if (data.dietaryPreference !== undefined) {
    updateFields.dietaryPreference = data.dietaryPreference || null;
  }
  if (data.whatsappNumber !== undefined) {
    updateFields.whatsappNumber = data.whatsappNumber || null;
  }
  if (data.whatsappOptIn !== undefined) {
    updateFields.whatsappOptIn = data.whatsappOptIn;
  }
  if (data.emailRemindersOptIn !== undefined) {
    updateFields.emailRemindersOptIn = data.emailRemindersOptIn;
  }
  if (data.lastCompletedStep !== undefined) {
    updateFields.lastCompletedStep = data.lastCompletedStep;
  }
  if (data.complete) {
    updateFields.programStartDate = now;
  }

  await db
    .insert(memberProfiles)
    .values({
      userId,
      ...updateFields,
    })
    .onConflictDoUpdate({
      target: memberProfiles.userId,
      set: updateFields,
    });

  // Sync primaryGoal and onboardingCompleted on user table
  const userUpdates: Partial<typeof user.$inferInsert> = { updatedAt: now };
  if (data.fitnessGoal !== undefined) {
    userUpdates.primaryGoal = data.fitnessGoal || "Weight Loss";
  }
  if (data.complete) {
    userUpdates.onboardingCompleted = true;
  }

  await db.update(user).set(userUpdates).where(eq(user.id, userId));

  // Record Week 0 baseline progress entry if not already recorded (never overwrites history)
  if (data.complete) {
    const existingWeek0 = await db
      .select({ id: progressMetrics.id })
      .from(progressMetrics)
      .where(
        and(
          eq(progressMetrics.userId, userId),
          eq(progressMetrics.weekNumber, 0)
        )
      )
      .limit(1);

    if (existingWeek0.length === 0) {
      const [profile] = await db
        .select()
        .from(memberProfiles)
        .where(eq(memberProfiles.userId, userId))
        .limit(1);

      if (profile && profile.startingWeightKg) {
        await db.insert(progressMetrics).values({
          userId,
          weekNumber: 0,
          weightKg: profile.startingWeightKg,
          waistCm: profile.startingWaistCm,
          notes: "Week 0 starting baseline from fitness assessment",
          recordedAt: now,
        });
      }
    }
  }

  return NextResponse.json({ ok: true });
}
