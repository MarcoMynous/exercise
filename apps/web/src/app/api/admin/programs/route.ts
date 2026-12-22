import { NextResponse } from "next/server";
import { z } from "zod";
import { db, eq, trainingPrograms } from "@atelier/db";
import { getAdminSession, logAuditEvent } from "@/lib/admin-auth";

const createProgramSchema = z.object({
  title: z.string().trim().min(2).max(100),
  category: z.enum(["dream_body", "personal_coaching"]),
  durationLabel: z.string().trim().min(2).max(40),
  durationWeeks: z.number().int().min(1).max(24),
  priceNgn: z.number().int().min(0).max(5_000_000),
  isFree: z.boolean().default(false),
  isTestUnlocked: z.boolean().default(true),
  description: z.string().trim().min(5).max(500),
  introVideoUrl: z.string().trim().min(1).default("/videos/training/2-week-reset.mp4"),
  coverImage: z.string().trim().min(1).default("/images/training/figure-fullbody.jpg"),
});

const updateProgramSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(2).max(100).optional(),
  priceNgn: z.number().int().min(0).max(5_000_000).optional(),
  isFree: z.boolean().optional(),
  isTestUnlocked: z.boolean().optional(),
  introVideoUrl: z.string().trim().min(1).optional(),
  description: z.string().trim().min(5).max(500).optional(),
});

function toSlug(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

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

  const parsed = createProgramSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check program fields", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = `${toSlug(data.title)}-${Date.now().toString(36).slice(-4)}`;

  const [created] = await db
    .insert(trainingPrograms)
    .values({
      slug,
      title: data.title,
      category: data.category,
      durationLabel: data.durationLabel,
      durationWeeks: data.durationWeeks,
      priceNgn: data.isFree ? 0 : data.priceNgn,
      isFree: data.isFree,
      isTestUnlocked: data.isTestUnlocked,
      description: data.description,
      introVideoUrl: data.introVideoUrl,
      introSummary: `Welcome to ${data.title}. Watch this walkthrough before starting Week 1.`,
      coverImage: data.coverImage,
      sortOrder: 10,
    })
    .returning();

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "program.created",
    targetType: "training_program",
    targetId: created.id,
    details: `Created program "${created.title}" (${created.durationLabel})`,
  });

  return NextResponse.json({ ok: true, program: created }, { status: 201 });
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

  const parsed = updateProgramSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid program update", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { id, ...updates } = parsed.data;
  const [updated] = await db
    .update(trainingPrograms)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(trainingPrograms.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "program.updated",
    targetType: "training_program",
    targetId: updated.id,
    details: `Updated "${updated.title}" (₦${updated.priceNgn.toLocaleString("en-NG")}, free=${updated.isFree}, testUnlocked=${updated.isTestUnlocked})`,
  });

  return NextResponse.json({ ok: true, program: updated });
}
