import {
  adminMessages,
  auditLogs,
  automationRules,
  businessSettings,
  checkInReviews,
  db,
  eq,
  memberProfiles,
  payments,
  programEnrollments,
  progressMetrics,
  user,
} from "@atelier/db";
import { sendEmail } from "@atelier/email";

const DEFAULT_ADMIN_EMAIL = "ulonnamugochukwu@gmail.com";

export async function runDailyAdminDigest(triggeredBy: string) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [
    allUsers,
    allPayments,
    allEnrollments,
    allMetrics,
    allReviews,
    [profileSetting],
  ] = await Promise.all([
    db.select({ id: user.id, createdAt: user.createdAt }).from(user),
    db.select().from(payments),
    db.select({ id: programEnrollments.id }).from(programEnrollments),
    db.select({ id: progressMetrics.id }).from(progressMetrics),
    db.select({ metricId: checkInReviews.metricId }).from(checkInReviews),
    db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.key, "business_profile"))
      .limit(1),
  ]);

  const supportEmail =
    typeof profileSetting?.value?.supportEmail === "string" &&
    profileSetting.value.supportEmail.includes("@")
      ? profileSetting.value.supportEmail
      : DEFAULT_ADMIN_EMAIL;

  const yesterdaySales = allPayments
    .filter((p) => p.status === "successful" && p.createdAt >= since)
    .reduce((sum, p) => sum + p.amountNgn, 0);

  const newMembers = allUsers.filter((u) => u.createdAt >= since).length;
  const reviewedIds = new Set(allReviews.map((r) => r.metricId));
  const checkInsAwaitingReview = allMetrics.filter(
    (m) => !reviewedIds.has(m.id)
  ).length;
  const pendingPayments = allPayments.filter(
    (p) => p.status === "pending"
  ).length;

  const formattedSales = `₦${yesterdaySales.toLocaleString("en-NG")}`;
  const dateLabel = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const text = [
    `DREAM BODY — DAILY BUSINESS DIGEST (${dateLabel})`,
    "",
    "Good morning, Coach. Here is what needs your attention today:",
    `- Last 24h verified sales: ${formattedSales}`,
    `- New registrations (24h): ${newMembers}`,
    `- Active training enrollments: ${allEnrollments.length}`,
    `- Check-ins awaiting review: ${checkInsAwaitingReview}`,
    `- Pending payment verifications: ${pendingPayments}`,
    "",
    "Open Admin Workspace: https://dream-body-fitness-tau.vercel.app/admin",
  ].join("\n");

  const html = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #F3F5F1; padding: 32px 16px; color: #252B25;">
    <div style="max-width: 560px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E3E8E0; border-radius: 16px; overflow: hidden;">
      <div style="background: #EAF0E7; padding: 28px 28px 24px;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: #722F43; font-weight: 700;">YOUR DAILY BUSINESS DIGEST · ${dateLabel.toUpperCase()}</p>
        <h1 style="margin: 8px 0 6px; font-family: Georgia, serif; font-size: 28px; font-weight: 500; color: #252B25;">Good morning, Coach.</h1>
        <p style="margin: 0; font-size: 14px; color: #626B61;">Here's everything that needs your attention today.</p>
      </div>
      <div style="padding: 24px 28px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 10px 0; color: #626B61; border-bottom: 1px solid #E3E8E0;">Last 24h verified sales</td>
            <td style="padding: 10px 0; text-align: right; font-weight: 700; color: #252B25; border-bottom: 1px solid #E3E8E0;">${formattedSales}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #626B61; border-bottom: 1px solid #E3E8E0;">New members (24h)</td>
            <td style="padding: 10px 0; text-align: right; font-weight: 700; color: #252B25; border-bottom: 1px solid #E3E8E0;">${newMembers}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #626B61; border-bottom: 1px solid #E3E8E0;">Active enrollments</td>
            <td style="padding: 10px 0; text-align: right; font-weight: 700; color: #252B25; border-bottom: 1px solid #E3E8E0;">${allEnrollments.length}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #626B61; border-bottom: 1px solid #E3E8E0;">Check-ins awaiting review</td>
            <td style="padding: 10px 0; text-align: right; font-weight: 700; color: #722F43; border-bottom: 1px solid #E3E8E0;">${checkInsAwaitingReview}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #626B61;">Pending payment verifications</td>
            <td style="padding: 10px 0; text-align: right; font-weight: 700; color: #252B25;">${pendingPayments}</td>
          </tr>
        </table>
        <div style="margin-top: 24px;">
          <a href="https://dream-body-fitness-tau.vercel.app/admin" style="display: inline-block; background: #722F43; color: #FFFFFF; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 22px; border-radius: 10px;">Open Admin Workspace &rarr;</a>
        </div>
        <p style="margin: 20px 0 0; font-size: 12px; color: #626B61;">Private member measurements, photos, and coaching notes remain securely inside your dashboard.</p>
      </div>
    </div>
  </div>`;

  await sendEmail({
    to: supportEmail,
    subject: `Dream Body Daily Digest — ${checkInsAwaitingReview} check-ins, ${formattedSales} sales`,
    text,
    html,
  });

  await db.insert(auditLogs).values({
    actorEmail: triggeredBy,
    action: "cron.daily_digest_sent",
    targetType: "automation",
    targetId: "daily_digest",
    details: `Sent Daily Business Digest to ${supportEmail} (${formattedSales} sales, ${checkInsAwaitingReview} check-ins awaiting review)`,
  });

  return {
    sentTo: supportEmail,
    yesterdaySales,
    newMembers,
    checkInsAwaitingReview,
    pendingPayments,
  };
}

export async function runAutomatedReminders(triggeredBy: string) {
  const activeRules = await db
    .select()
    .from(automationRules)
    .where(eq(automationRules.isActive, true));

  const emailEligibleRules = activeRules.filter(
    (r) =>
      (r.channel === "email" || r.channel === "both") &&
      (r.triggerKey === "check_in_upcoming" ||
        r.triggerKey === "incomplete_onboarding")
  );

  if (emailEligibleRules.length === 0) {
    return { dispatched: 0, skipped: 0, note: "No active email reminder rules." };
  }

  const [allUsers, profiles, recentMessages] = await Promise.all([
    db.select().from(user),
    db.select().from(memberProfiles),
    db.select().from(adminMessages),
  ]);

  const profileMap = new Map(profiles.map((p) => [p.userId, p]));
  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentlyEmailedUserIds = new Set(
    recentMessages
      .filter((m) => m.recipientUserId && m.createdAt >= last24h)
      .map((m) => m.recipientUserId as string)
  );

  let dispatched = 0;
  let skipped = 0;

  for (const member of allUsers) {
    if (member.role === "admin") continue;
    const profile = profileMap.get(member.id);

    // Respect opt-in consent and duplicate-send protection
    if (!profile?.emailRemindersOptIn || recentlyEmailedUserIds.has(member.id)) {
      skipped++;
      continue;
    }

    const rule = emailEligibleRules[0];
    const firstName = member.name?.split(" ")[0] || "there";
    const body = rule.templateBody.replace(/\{\{first_name\}\}/g, firstName);

    try {
      await sendEmail({
        to: member.email,
        subject: `${rule.name} — Dream Body`,
        text: `${body}\n\nOpen your dashboard: https://dream-body-fitness-tau.vercel.app/app`,
        html: `<div style="font-family: -apple-system, sans-serif; color: #252B25; max-width: 540px; margin: 0 auto; padding: 24px;">
          <p style="font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: #722F43; font-weight: 700;">DREAM BODY</p>
          <p style="font-size: 15px; line-height: 1.6;">${body}</p>
          <p style="margin-top: 20px;"><a href="https://dream-body-fitness-tau.vercel.app/app" style="display: inline-block; background: #722F43; color: #FFFFFF; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; font-size: 13.5px;">Open Dashboard</a></p>
        </div>`,
      });

      await db.insert(adminMessages).values({
        recipientUserId: member.id,
        recipientLabel: `${member.name || member.email} (${member.email})`,
        channel: "email",
        templateKey: rule.triggerKey,
        subject: `${rule.name} — Dream Body`,
        body,
        status: "sent",
        sentBy: triggeredBy,
      });

      dispatched++;
    } catch {
      skipped++;
    }
  }

  await db.insert(auditLogs).values({
    actorEmail: triggeredBy,
    action: "cron.reminders_executed",
    targetType: "automation",
    targetId: "reminders",
    details: `Automated reminders run completed: ${dispatched} sent, ${skipped} skipped (consent/dedupe).`,
  });

  return { dispatched, skipped };
}
