import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  and,
  db,
  eq,
  programWorkouts,
  workoutCompletions,
} from "@atelier/db";
import { auth } from "@/lib/auth";

const completeSchema = z.object({
  workoutId: z.string().uuid(),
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

  const parsed = completeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid workoutId required" }, { status: 400 });
  }

  const [workout] = await db
    .select()
    .from(programWorkouts)
    .where(eq(programWorkouts.id, parsed.data.workoutId))
    .limit(1);

  if (!workout) {
    return NextResponse.json({ error: "Workout not found" }, { status: 404 });
  }

  await db
    .insert(workoutCompletions)
    .values({
      userId: session.user.id,
      programId: workout.programId,
      workoutId: workout.id,
      weekNumber: workout.weekNumber,
      dayNumber: workout.dayNumber,
      durationMinutes: workout.durationMinutes,
    })
    .onConflictDoNothing({
      target: [workoutCompletions.userId, workoutCompletions.workoutId],
    });

  const completedInWeek = await db
    .select({ id: workoutCompletions.id })
    .from(workoutCompletions)
    .where(
      and(
        eq(workoutCompletions.userId, session.user.id),
        eq(workoutCompletions.programId, workout.programId),
        eq(workoutCompletions.weekNumber, workout.weekNumber)
      )
    );

  return NextResponse.json({
    ok: true,
    weekNumber: workout.weekNumber,
    completedCountInWeek: completedInWeek.length,
  });
}
