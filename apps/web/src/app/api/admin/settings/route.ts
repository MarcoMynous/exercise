import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { businessSettings, db } from "@atelier/db";
import { getAdminSession, logAuditEvent } from "@/lib/admin-auth";

const updateSettingSchema = z.object({
  key: z.string().trim().min(2).max(60),
  value: z.record(z.string(), z.unknown()),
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

  const parsed = updateSettingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }

  const now = new Date();
  const [saved] = await db
    .insert(businessSettings)
    .values({
      key: parsed.data.key,
      value: parsed.data.value,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: businessSettings.key,
      set: {
        value: parsed.data.value,
        updatedAt: now,
      },
    })
    .returning();

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "settings.updated",
    targetType: "business_settings",
    targetId: parsed.data.key,
    details: `Updated settings group "${parsed.data.key}"`,
  });

  if (parsed.data.key === "landing_content") {
    revalidatePath("/");
  }

  return NextResponse.json({ ok: true, setting: saved });
}
