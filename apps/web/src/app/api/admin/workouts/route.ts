import { NextResponse } from "next/server";
import { z } from "zod";
import { db, eq, programWorkouts } from "@atelier/db";
import { getAdminSession, logAuditEvent } from "@/lib/admin-auth";

const exerciseSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  sets: z.number().int().min(1).max(20),
  reps: z.string().trim().min(1).max(40),
  restSeconds: z.number().int().min(0).max(300),
  coachingNote: z.string().trim().max(400).default(""),
  image: z.string().trim().min(1).default("/images/training/figure-fullbody.jpg"),
});

const createWorkoutSchema = z.object({
  programId: z.string().uuid(),
  weekNumber: z.number().int().min(1).max(24),
  dayNumber: z.number().int().min(1).max(7),
  title: z.string().trim().min(2).max(120),
  durationMinutes: z.number().int().min(0).max(180).default(30),
  difficulty: z.string().trim().max(40).default("All Levels"),
  equipment: z.string().trim().max(120).default("Dumbbells, mat"),
  isRestDay: z.boolean().default(false),
  description: z.string().trim().max(500).default(""),
  videoUrl: z.string().trim().min(1).default("/videos/training/8-week-dream-body.mp4"),
  figureImage: z.string().trim().min(1).default("/images/training/figure-fullbody.jpg"),
  exercises: z.array(exerciseSchema).default([]),
});

const updateWorkoutSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(2).max(120),
  durationMinutes: z.number().int().min(0).max(180),
  difficulty: z.string().trim().max(40),
  equipment: z.string().trim().max(120),
  isRestDay: z.boolean(),
  description: z.string().trim().max(500),
  videoUrl: z.string().trim().min(1),
  figureImage: z.string().trim().min(1),
  exercises: z.array(exerciseSchema),
});

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createWorkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check workout fields", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const slug = `w${d.weekNumber}-d${d.dayNumber}-${Date.now().toString(36)}`;

  const [created] = await db
    .insert(programWorkouts)
    .values({
      programId: d.programId,
      slug,
      weekNumber: d.weekNumber,
      dayNumber: d.dayNumber,
      title: d.title,
      durationMinutes: d.isRestDay ? 0 : d.durationMinutes,
      difficulty: d.difficulty,
      equipment: d.equipment,
      isRestDay: d.isRestDay,
      description: d.description || "Structured training session.",
      videoUrl: d.videoUrl,
      figureImage: d.figureImage,
      exercises: d.isRestDay ? [] : d.exercises,
    })
    .onConflictDoUpdate({
      target: [
        programWorkouts.programId,
        programWorkouts.weekNumber,
        programWorkouts.dayNumber,
      ],
      set: {
        title: d.title,
        durationMinutes: d.isRestDay ? 0 : d.durationMinutes,
        difficulty: d.difficulty,
        equipment: d.equipment,
        isRestDay: d.isRestDay,
        description: d.description || "Structured training session.",
        videoUrl: d.videoUrl,
        figureImage: d.figureImage,
        exercises: d.isRestDay ? [] : d.exercises,
      },
    })
    .returning();

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "workout.saved",
    targetType: "program_workout",
    targetId: created.id,
    details: `Saved Week ${d.weekNumber} Day ${d.dayNumber}: "${created.title}" (${d.exercises.length} exercises)`,
  });

  return NextResponse.json({ ok: true, workout: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateWorkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check workout fields", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { id, ...updates } = parsed.data;

  const [updated] = await db
    .update(programWorkouts)
    .set({
      ...updates,
      durationMinutes: updates.isRestDay ? 0 : updates.durationMinutes,
      exercises: updates.isRestDay ? [] : updates.exercises,
    })
    .where(eq(programWorkouts.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Workout not found" }, { status: 404 });
  }

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "workout.updated",
    targetType: "program_workout",
    targetId: updated.id,
    details: `Updated "${updated.title}" (W${updated.weekNumber}D${updated.dayNumber}, ${updated.exercises.length} exercises)`,
  });

  return NextResponse.json({ ok: true, workout: updated });
}

export async function DELETE(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Workout id required" }, { status: 400 });
  }

  const [deleted] = await db
    .delete(programWorkouts)
    .where(eq(programWorkouts.id, id))
    .returning();

  if (deleted) {
    await logAuditEvent({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "workout.deleted",
      targetType: "program_workout",
      targetId: deleted.id,
      details: `Removed workout "${deleted.title}" (W${deleted.weekNumber}D${deleted.dayNumber})`,
    });
  }

  return NextResponse.json({ ok: true });
}
