import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db, eq, memberProfiles, user } from "@atelier/db";
import { auth } from "@/lib/auth";

const profileUpdateSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  fitnessGoal: z.string().trim().max(120).optional().or(z.literal("")),
  trainingExperience: z
    .enum(["beginner", "intermediate", "experienced", ""])
    .optional(),
  trainingLocation: z.enum(["gym", "home", "both", ""]).optional(),
  trainingFrequency: z
    .enum(["2_days", "3_days", "4_days", "5_plus", ""])
    .optional(),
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

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your profile details", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const now = new Date();

  await db
    .update(user)
    .set({ name: data.name, updatedAt: now })
    .where(eq(user.id, session.user.id));

  await db
    .insert(memberProfiles)
    .values({
      userId: session.user.id,
      fitnessGoal: data.fitnessGoal || null,
      trainingExperience: data.trainingExperience || null,
      trainingLocation: data.trainingLocation || null,
      trainingFrequency: data.trainingFrequency || null,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: memberProfiles.userId,
      set: {
        fitnessGoal: data.fitnessGoal || null,
        trainingExperience: data.trainingExperience || null,
        trainingLocation: data.trainingLocation || null,
        trainingFrequency: data.trainingFrequency || null,
        updatedAt: now,
      },
    });

  return NextResponse.json({ ok: true });
}
