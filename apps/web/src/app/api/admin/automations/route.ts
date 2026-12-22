import { NextResponse } from "next/server";
import { z } from "zod";
import { automationRules, db, eq } from "@atelier/db";
import { getAdminSession, logAuditEvent } from "@/lib/admin-auth";

const toggleSchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean(),
});

const createSchema = z.object({
  name: z.string().trim().min(2).max(100),
  triggerKey: z.string().trim().min(2).max(60),
  audience: z.string().trim().min(2).max(140),
  channel: z.enum(["email", "whatsapp", "both"]),
  scheduleLabel: z.string().trim().min(2).max(100),
  templateBody: z.string().trim().min(5).max(1000),
  stopOnComplete: z.boolean().default(true),
});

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

  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid toggle payload" }, { status: 400 });
  }

  const [updated] = await db
    .update(automationRules)
    .set({ isActive: parsed.data.isActive, updatedAt: new Date() })
    .where(eq(automationRules.id, parsed.data.id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Rule not found" }, { status: 404 });
  }

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: parsed.data.isActive ? "automation.enabled" : "automation.paused",
    targetType: "automation_rule",
    targetId: updated.id,
    details: `${parsed.data.isActive ? "Enabled" : "Paused"} "${updated.name}"`,
  });

  return NextResponse.json({ ok: true, rule: updated });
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

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check automation rule fields" },
      { status: 400 }
    );
  }

  const [created] = await db
    .insert(automationRules)
    .values({ ...parsed.data, isActive: true })
    .returning();

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "automation.created",
    targetType: "automation_rule",
    targetId: created.id,
    details: `Created rule "${created.name}" (${created.channel})`,
  });

  return NextResponse.json({ ok: true, rule: created }, { status: 201 });
}
