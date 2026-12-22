import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { and, db, eq, memberProfiles, progressMetrics, user } from "@atelier/db";
import { auth } from "@/lib/auth";

const numericStringSchema = z
  .string()
  .trim()
  .refine((v) => v === "" || (!Number.isNaN(Number(v)) && Number(v) > 0 && Number(v) < 500), {
    message: "Please enter a valid positive number",
  })
  .optional();

const onboardingPayloadSchema = z.object({
  fitnessGoal: z.string().trim().max(120).optional(),
  startingWeightKg: numericStringSchema,
  heightCm: numericStringSchema,
  startingWaistCm: numericStringSchema,
  trainingExperience: z
    .enum(["beginner", "intermediate", "experienced", ""])
    .optional(),
  trainingLocation: z.enum(["gym", "home", "both", ""]).optional(),
  trainingFrequency: z
    .enum(["2_days", "3_days", "4_days", "5_plus", ""])
    .optional(),
  startingPhotoKey: z.string().max(1_500_000).optional(),
  whatsappNumber: z.string().trim().max(30).optional(),
  whatsappOptIn: z.boolean().optional(),
  emailRemindersOptIn: z.boolean().optional(),
  lastCompletedStep: z.number().int().min(0).max(6).optional(),
  complete: z.boolean().optional(),
});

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
    updateFields.fitnessGoal = data.fitnessGoal || null;
  }
  if (data.startingWeightKg !== undefined) {
    updateFields.startingWeightKg = data.startingWeightKg || null;
  }
  if (data.heightCm !== undefined) {
    updateFields.heightCm = data.heightCm || null;
  }
  if (data.startingWaistCm !== undefined) {
    updateFields.startingWaistCm = data.startingWaistCm || null;
  }
  if (data.trainingExperience !== undefined) {
    updateFields.trainingExperience = data.trainingExperience || null;
  }
  if (data.trainingLocation !== undefined) {
    updateFields.trainingLocation = data.trainingLocation || null;
  }
  if (data.trainingFrequency !== undefined) {
    updateFields.trainingFrequency = data.trainingFrequency || null;
  }
  if (data.startingPhotoKey !== undefined) {
    updateFields.startingPhotoKey = data.startingPhotoKey || null;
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
    userUpdates.primaryGoal = data.fitnessGoal || null;
  }
  if (data.complete) {
    userUpdates.onboardingCompleted = true;
  }

  await db.update(user).set(userUpdates).where(eq(user.id, userId));

  // On completion, record Week 0 baseline progress entry if not already recorded (never overwrites history)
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

      if (
        profile &&
        (profile.startingWeightKg ||
          profile.startingWaistCm ||
          profile.startingPhotoKey)
      ) {
        await db.insert(progressMetrics).values({
          userId,
          weekNumber: 0,
          weightKg: profile.startingWeightKg,
          waistCm: profile.startingWaistCm,
          photoKey: profile.startingPhotoKey,
          notes: "Week 0 starting baseline from onboarding",
          recordedAt: now,
        });
      }
    }
  }

  return NextResponse.json({ ok: true });
}
