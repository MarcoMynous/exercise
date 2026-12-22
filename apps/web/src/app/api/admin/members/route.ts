import { NextResponse } from "next/server";
import { z } from "zod";
import {
  and,
  db,
  entitlements,
  eq,
  memberNotes,
  user,
} from "@atelier/db";
import { getAdminSession, logAuditEvent } from "@/lib/admin-auth";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("grant_access"),
    userId: z.string().min(1),
    entitlementType: z.enum([
      "personal_coaching",
      "dream_body_program",
      "cookbook_full",
      "single_recipe",
    ]),
    reason: z.string().trim().min(2).max(200),
  }),
  z.object({
    action: z.literal("revoke_access"),
    entitlementId: z.string().uuid(),
    userId: z.string().min(1),
    reason: z.string().trim().min(2).max(200),
  }),
  z.object({
    action: z.literal("add_note"),
    userId: z.string().min(1),
    note: z.string().trim().min(1).max(1000),
  }),
  z.object({
    action: z.literal("add_member"),
    name: z.string().trim().min(1).max(80),
    email: z.string().email(),
  }),
]);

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

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request fields", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;

  if (data.action === "grant_access") {
    const [created] = await db
      .insert(entitlements)
      .values({
        userId: data.userId,
        type: data.entitlementType,
        status: "active",
        source: "admin_grant",
      })
      .returning();

    await logAuditEvent({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "entitlement.granted",
      targetType: "user",
      targetId: data.userId,
      details: `Granted complimentary ${data.entitlementType}. Reason: ${data.reason}`,
    });

    return NextResponse.json({ ok: true, entitlement: created }, { status: 201 });
  }

  if (data.action === "revoke_access") {
    await db
      .update(entitlements)
      .set({ status: "revoked", updatedAt: new Date() })
      .where(
        and(
          eq(entitlements.id, data.entitlementId),
          eq(entitlements.userId, data.userId)
        )
      );

    await logAuditEvent({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "entitlement.revoked",
      targetType: "entitlement",
      targetId: data.entitlementId,
      details: `Revoked entitlement for user ${data.userId}. Reason: ${data.reason}`,
    });

    return NextResponse.json({ ok: true });
  }

  if (data.action === "add_note") {
    const [note] = await db
      .insert(memberNotes)
      .values({
        userId: data.userId,
        authorId: admin.id,
        authorName: admin.name,
        note: data.note,
      })
      .returning();

    await logAuditEvent({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "member.note_added",
      targetType: "user",
      targetId: data.userId,
      details: "Added internal coaching note",
    });

    return NextResponse.json({ ok: true, note }, { status: 201 });
  }

  // add_member
  const normalizedEmail = data.email.trim().toLowerCase();
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, normalizedEmail))
    .limit(1);

  if (existing) {
    return NextResponse.json(
      { error: "A member with this email already exists." },
      { status: 409 }
    );
  }

  const newId = crypto.randomUUID();
  const now = new Date();
  const [created] = await db
    .insert(user)
    .values({
      id: newId,
      name: data.name,
      email: normalizedEmail,
      emailVerified: false,
      role: "member",
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "member.created",
    targetType: "user",
    targetId: newId,
    details: `Added member ${data.name} (${normalizedEmail})`,
  });

  return NextResponse.json({ ok: true, member: created }, { status: 201 });
}
