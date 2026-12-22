import { NextResponse } from "next/server";
import { z } from "zod";
import { adminMessages, db, eq, user } from "@atelier/db";
import { sendEmail } from "@atelier/email";
import { getAdminSession, logAuditEvent } from "@/lib/admin-auth";

const sendSchema = z.object({
  recipientUserId: z.string().optional(),
  recipientEmail: z.string().email().optional(),
  recipientLabel: z.string().trim().min(1).max(160),
  channel: z.enum(["email", "whatsapp", "both"]),
  templateKey: z.string().trim().default("custom"),
  subject: z.string().trim().max(160).default("Message from Dream Body Coach"),
  body: z.string().trim().min(2).max(2000),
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

  const parsed = sendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check message details", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  let targetEmail = data.recipientEmail;

  if (!targetEmail && data.recipientUserId) {
    const [u] = await db
      .select({ email: user.email })
      .from(user)
      .where(eq(user.id, data.recipientUserId))
      .limit(1);
    targetEmail = u?.email;
  }

  let deliveryStatus = "queued";
  let note = "";

  if ((data.channel === "email" || data.channel === "both") && targetEmail) {
    try {
      await sendEmail({
        to: targetEmail,
        subject: data.subject || "Update from Dream Body",
        text: data.body,
        html: `<div style="font-family: -apple-system, sans-serif; color: #252B25; max-width: 560px; margin: 0 auto; padding: 24px;">
          <p style="font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; color: #722F43; font-weight: 600;">DREAM BODY</p>
          <p style="font-size: 15px; line-height: 1.65; white-space: pre-wrap;">${data.body.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
          <p style="margin-top: 24px; font-size: 13px; color: #626B61;">Sign in anytime at <a href="https://dream-body-fitness-tau.vercel.app/sign-in" style="color: #722F43;">dream-body-fitness-tau.vercel.app</a></p>
        </div>`,
      });
      deliveryStatus = data.channel === "both" ? "sent_email_whatsapp_queued" : "sent";
      note = `Delivered email to ${targetEmail}`;
    } catch {
      deliveryStatus = "failed";
      note = "Email delivery failed — check SMTP configuration";
    }
  } else if (data.channel === "whatsapp") {
    deliveryStatus = "queued";
    note = "Logged for WhatsApp Cloud API (connect Meta WhatsApp credentials in Settings to dispatch live)";
  }

  const [saved] = await db
    .insert(adminMessages)
    .values({
      recipientUserId: data.recipientUserId || null,
      recipientLabel: data.recipientLabel,
      channel: data.channel,
      templateKey: data.templateKey,
      subject: data.subject,
      body: data.body,
      status: deliveryStatus,
      sentBy: admin.email,
    })
    .returning();

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "communication.sent",
    targetType: "admin_message",
    targetId: saved.id,
    details: `${data.channel.toUpperCase()} to ${data.recipientLabel} (${deliveryStatus})`,
  });

  return NextResponse.json({ ok: true, message: saved, note }, { status: 201 });
}
