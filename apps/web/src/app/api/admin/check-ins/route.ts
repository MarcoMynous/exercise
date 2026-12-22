import { NextResponse } from "next/server";
import { z } from "zod";
import { checkInReviews, db } from "@atelier/db";
import { getAdminSession, logAuditEvent } from "@/lib/admin-auth";

const reviewSchema = z.object({
  metricId: z.string().uuid(),
  feedback: z.string().trim().min(2).max(2000),
  nextSteps: z.string().trim().max(1000).default(""),
  status: z.enum(["draft", "published"]).default("published"),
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

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter coach feedback", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const now = new Date();

  const [review] = await db
    .insert(checkInReviews)
    .values({
      metricId: data.metricId,
      coachId: admin.id,
      feedback: data.feedback,
      nextSteps: data.nextSteps,
      status: data.status,
      reviewedAt: now,
    })
    .onConflictDoUpdate({
      target: checkInReviews.metricId,
      set: {
        coachId: admin.id,
        feedback: data.feedback,
        nextSteps: data.nextSteps,
        status: data.status,
        reviewedAt: now,
      },
    })
    .returning();

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action:
      data.status === "published"
        ? "check_in.review_published"
        : "check_in.review_draft_saved",
    targetType: "progress_metric",
    targetId: data.metricId,
    details: `Saved ${data.status} coach feedback`,
  });

  return NextResponse.json({ ok: true, review }, { status: 201 });
}
