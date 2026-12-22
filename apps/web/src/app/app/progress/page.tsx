import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { desc, db, eq, progressMetrics } from "@atelier/db";
import { auth } from "@/lib/auth";
import { ProgressOverview } from "@/components/member/progress/ProgressOverview";

export default async function ProgressPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const rows = await db
    .select()
    .from(progressMetrics)
    .where(eq(progressMetrics.userId, session.user.id))
    .orderBy(desc(progressMetrics.recordedAt));

  const serialized = rows.map((row) => ({
    id: row.id,
    weekNumber: row.weekNumber,
    weightKg: row.weightKg,
    waistCm: row.waistCm,
    notes: row.notes,
    recordedAt: row.recordedAt.toISOString(),
  }));

  return <ProgressOverview entries={serialized} />;
}
