import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db, progressMetrics } from "@atelier/db";
import { auth } from "@/lib/auth";

const checkInSchema = z.object({
  weekNumber: z.number().int().min(1).max(52).default(3),
  energyLevel: z.number().int().min(1).max(5),
  sleepQuality: z.number().int().min(1).max(5),
  stressLevel: z.number().int().min(1).max(5),
  workoutsCompleted: z.number().int().min(0).max(7),
  trainingFeeling: z.string().min(1).max(120),
  weightKg: z.string().max(12).optional().or(z.literal("")),
  waistCm: z.string().max(12).optional().or(z.literal("")),
  photoDataUrl: z.string().max(350_000).optional().or(z.literal("")),
  wins: z.string().max(600).optional().or(z.literal("")),
  challenges: z.string().max(600).optional().or(z.literal("")),
  coachQuestion: z.string().max(600).optional().or(z.literal("")),
});

function parseOptionalNumeric(value?: string): string | null {
  if (!value || !value.trim()) return null;
  const num = Number(value.trim());
  if (!Number.isFinite(num) || num <= 0 || num > 400) return null;
  return num.toFixed(2);
}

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
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = checkInSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your check-in fields", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const noteParts = [
    `Weekly Check-In · Energy ${data.energyLevel}/5, Sleep ${data.sleepQuality}/5, Stress ${data.stressLevel}/5`,
    `Training: ${data.workoutsCompleted} sessions (${data.trainingFeeling})`,
  ];
  if (data.wins?.trim()) noteParts.push(`Win: ${data.wins.trim()}`);
  if (data.challenges?.trim()) noteParts.push(`Challenge: ${data.challenges.trim()}`);
  if (data.coachQuestion?.trim()) noteParts.push(`Note for coach: ${data.coachQuestion.trim()}`);

  const [inserted] = await db
    .insert(progressMetrics)
    .values({
      userId: session.user.id,
      weekNumber: data.weekNumber,
      weightKg: parseOptionalNumeric(data.weightKg),
      waistCm: parseOptionalNumeric(data.waistCm),
      photoKey: data.photoDataUrl ? data.photoDataUrl : null,
      notes: noteParts.join(" · "),
    })
    .returning();

  return NextResponse.json({ ok: true, entry: inserted }, { status: 201 });
}
