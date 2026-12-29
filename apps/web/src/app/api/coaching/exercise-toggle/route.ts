import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { and, coachingExerciseCompletions, db, eq } from "@atelier/db";
import { auth } from "@/lib/auth";

const toggleSchema = z.object({
  level: z.enum(["beginner", "intermediate", "advanced"]),
  weekNumber: z.number().int().min(1).max(4),
  dayKey: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday"]),
  exerciseId: z.string().min(1).max(80),
  completed: z.boolean(),
});

export async function POST(request: Request) {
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
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid exercise payload" }, { status: 400 });
  }

  const { level, weekNumber, dayKey, exerciseId, completed } = parsed.data;
  const userId = session.user.id;

  if (completed) {
    await db
      .insert(coachingExerciseCompletions)
      .values({
        userId,
        level,
        weekNumber,
        dayKey,
        exerciseId,
        completedAt: new Date(),
      })
      .onConflictDoNothing();
  } else {
    await db
      .delete(coachingExerciseCompletions)
      .where(
        and(
          eq(coachingExerciseCompletions.userId, userId),
          eq(coachingExerciseCompletions.level, level),
          eq(coachingExerciseCompletions.weekNumber, weekNumber),
          eq(coachingExerciseCompletions.dayKey, dayKey),
          eq(coachingExerciseCompletions.exerciseId, exerciseId)
        )
      );
  }

  return NextResponse.json({ ok: true, completed });
}
