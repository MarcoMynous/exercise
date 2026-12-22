import {
  checkInReviews,
  db,
  desc,
  progressMetrics,
  user,
} from "@atelier/db";
import { AdminCheckInsQueue } from "@/components/admin/AdminCheckInsQueue";

export default async function AdminCheckInsPage() {
  const [metrics, reviews, users] = await Promise.all([
    db
      .select()
      .from(progressMetrics)
      .orderBy(desc(progressMetrics.recordedAt)),
    db.select().from(checkInReviews),
    db
      .select({ id: user.id, name: user.name, email: user.email })
      .from(user),
  ]);

  const userMap = new Map(users.map((u) => [u.id, u]));
  const reviewMap = new Map(reviews.map((r) => [r.metricId, r]));

  return (
    <AdminCheckInsQueue
      items={metrics.map((m) => {
        const u = userMap.get(m.userId);
        const rev = reviewMap.get(m.id);
        return {
          id: m.id,
          userId: m.userId,
          memberName: u?.name || "Member",
          memberEmail: u?.email || "",
          weekNumber: m.weekNumber,
          weightKg: m.weightKg,
          waistCm: m.waistCm,
          notes: m.notes,
          recordedAt: m.recordedAt.toISOString(),
          review: rev
            ? {
                feedback: rev.feedback,
                nextSteps: rev.nextSteps,
                status: rev.status,
                reviewedAt: rev.reviewedAt.toISOString(),
              }
            : null,
        };
      })}
    />
  );
}
