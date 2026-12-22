import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db, eq, programEnrollments, trainingPrograms } from "@atelier/db";
import { auth } from "@/lib/auth";

const enrollSchema = z.object({
  programSlug: z.string().min(1),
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

  const parsed = enrollSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Program slug is required" }, { status: 400 });
  }

  const [program] = await db
    .select()
    .from(trainingPrograms)
    .where(eq(trainingPrograms.slug, parsed.data.programSlug))
    .limit(1);

  if (!program) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  if (!program.isFree && !program.isTestUnlocked) {
    return NextResponse.json(
      { error: "This program requires payment via Paystack before enrollment." },
      { status: 402 }
    );
  }

  const now = new Date();
  const [enrollment] = await db
    .insert(programEnrollments)
    .values({
      userId: session.user.id,
      programId: program.id,
      status: "active",
      introVideoWatched: false,
      enrolledAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [programEnrollments.userId, programEnrollments.programId],
      set: {
        status: "active",
        updatedAt: now,
      },
    })
    .returning();

  return NextResponse.json({ ok: true, enrollment, program }, { status: 201 });
}
