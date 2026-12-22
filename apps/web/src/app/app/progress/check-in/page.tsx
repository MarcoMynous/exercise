import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { desc, db, eq, progressMetrics } from "@atelier/db";
import { auth } from "@/lib/auth";
import { WeeklyCheckInFlow } from "@/components/member/progress/WeeklyCheckInFlow";

export default async function WeeklyCheckInPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const latest = await db
    .select({ weekNumber: progressMetrics.weekNumber })
    .from(progressMetrics)
    .where(eq(progressMetrics.userId, session.user.id))
    .orderBy(desc(progressMetrics.weekNumber))
    .limit(1);

  const nextWeek = Math.max(1, (latest[0]?.weekNumber ?? 0) + 1);

  return <WeeklyCheckInFlow defaultWeek={nextWeek} />;
}
