import { notFound } from "next/navigation";
import {
  adminMessages,
  db,
  desc,
  entitlements,
  eq,
  memberNotes,
  memberProfiles,
  payments,
  programEnrollments,
  progressMetrics,
  trainingPrograms,
  user,
  workoutCompletions,
} from "@atelier/db";
import { MemberDetailClient } from "@/components/admin/MemberDetailClient";

export default async function AdminMemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [
    [dbUser],
    [profile],
    userEntitlements,
    enrollments,
    programs,
    completions,
    metrics,
    msgs,
    notes,
    userPayments,
  ] = await Promise.all([
    db.select().from(user).where(eq(user.id, id)).limit(1),
    db.select().from(memberProfiles).where(eq(memberProfiles.userId, id)).limit(1),
    db
      .select()
      .from(entitlements)
      .where(eq(entitlements.userId, id))
      .orderBy(desc(entitlements.createdAt)),
    db.select().from(programEnrollments).where(eq(programEnrollments.userId, id)),
    db.select().from(trainingPrograms),
    db
      .select({ id: workoutCompletions.id })
      .from(workoutCompletions)
      .where(eq(workoutCompletions.userId, id)),
    db
      .select()
      .from(progressMetrics)
      .where(eq(progressMetrics.userId, id))
      .orderBy(desc(progressMetrics.recordedAt)),
    db
      .select()
      .from(adminMessages)
      .where(eq(adminMessages.recipientUserId, id))
      .orderBy(desc(adminMessages.createdAt)),
    db
      .select()
      .from(memberNotes)
      .where(eq(memberNotes.userId, id))
      .orderBy(desc(memberNotes.createdAt)),
    db.select().from(payments).where(eq(payments.userId, id)),
  ]);

  if (!dbUser) {
    notFound();
  }

  const progMap = new Map(programs.map((p) => [p.id, p.title]));
  const lifetimeSpendNgn = userPayments
    .filter((p) => p.status === "successful")
    .reduce((sum, p) => sum + p.amountNgn, 0);

  return (
    <MemberDetailClient
      member={{
        id: dbUser.id,
        name: dbUser.name || "Member",
        email: dbUser.email,
        role: dbUser.role || "member",
        onboardingCompleted: Boolean(dbUser.onboardingCompleted),
        createdAt: dbUser.createdAt.toISOString(),
      }}
      profile={
        profile
          ? {
              fitnessGoal: profile.fitnessGoal,
              trainingExperience: profile.trainingExperience,
              trainingLocation: profile.trainingLocation,
              trainingFrequency: profile.trainingFrequency,
              whatsappNumber: profile.whatsappNumber,
              whatsappOptIn: profile.whatsappOptIn,
              emailRemindersOptIn: profile.emailRemindersOptIn,
            }
          : null
      }
      entitlements={userEntitlements.map((e) => ({
        id: e.id,
        type: e.type,
        status: e.status,
        source: e.source,
        createdAt: e.createdAt.toISOString(),
      }))}
      enrolledPrograms={enrollments.map((e) => ({
        id: e.id,
        title: progMap.get(e.programId) || "Training Program",
        enrolledAt: e.enrolledAt.toISOString(),
      }))}
      workoutsCompletedCount={completions.length}
      checkIns={metrics.map((m) => ({
        id: m.id,
        weekNumber: m.weekNumber,
        weightKg: m.weightKg,
        waistCm: m.waistCm,
        notes: m.notes,
        recordedAt: m.recordedAt.toISOString(),
      }))}
      messages={msgs.map((m) => ({
        id: m.id,
        channel: m.channel,
        subject: m.subject,
        body: m.body,
        status: m.status,
        createdAt: m.createdAt.toISOString(),
      }))}
      notes={notes.map((n) => ({
        id: n.id,
        authorName: n.authorName,
        note: n.note,
        createdAt: n.createdAt.toISOString(),
      }))}
      lifetimeSpendNgn={lifetimeSpendNgn}
    />
  );
}
