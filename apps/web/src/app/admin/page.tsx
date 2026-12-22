import {
  auditLogs,
  checkInReviews,
  db,
  desc,
  eq,
  payments,
  programEnrollments,
  progressMetrics,
  recipes,
  user,
} from "@atelier/db";
import { OverviewDashboard } from "@/components/admin/OverviewDashboard";

export default async function AdminOverviewPage() {
  const [
    memberRows,
    enrollmentRows,
    recipeRows,
    paymentRows,
    metricRows,
    reviewRows,
    recentAuditRows,
  ] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      })
      .from(user)
      .orderBy(desc(user.createdAt)),
    db.select({ id: programEnrollments.id }).from(programEnrollments),
    db
      .select({ id: recipes.id })
      .from(recipes)
      .where(eq(recipes.status, "published")),
    db.select().from(payments),
    db.select({ id: progressMetrics.id }).from(progressMetrics),
    db.select({ metricId: checkInReviews.metricId }).from(checkInReviews),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(6),
  ]);

  const successfulPayments = paymentRows.filter(
    (p) => p.status === "successful"
  );
  const totalRevenueNgn = successfulPayments.reduce(
    (sum, p) => sum + p.amountNgn,
    0
  );
  const trainingRevenueNgn = successfulPayments
    .filter(
      (p) =>
        p.productType === "personal_coaching" ||
        p.productType === "dream_body_program" ||
        p.productType === "bundle"
    )
    .reduce((sum, p) => sum + p.amountNgn, 0);
  const cookbookRevenueNgn = successfulPayments
    .filter(
      (p) =>
        p.productType === "cookbook_full" || p.productType === "single_recipe"
    )
    .reduce((sum, p) => sum + p.amountNgn, 0);

  const reviewedIds = new Set(reviewRows.map((r) => r.metricId));
  const pendingCheckInsCount = metricRows.filter(
    (m) => !reviewedIds.has(m.id)
  ).length;
  const pendingPaymentsCount = paymentRows.filter(
    (p) => p.status === "pending"
  ).length;

  return (
    <OverviewDashboard
      data={{
        totalRevenueNgn,
        trainingRevenueNgn,
        cookbookRevenueNgn,
        totalMembers: memberRows.length,
        activeEnrollments: enrollmentRows.length,
        publishedRecipesCount: recipeRows.length,
        pendingCheckInsCount,
        pendingPaymentsCount,
        recentMembers: memberRows.slice(0, 5).map((m) => ({
          id: m.id,
          name: m.name || "Member",
          email: m.email,
          createdAt: m.createdAt.toISOString(),
        })),
        recentAudit: recentAuditRows.map((a) => ({
          id: a.id,
          action: a.action,
          actorEmail: a.actorEmail,
          details: a.details,
          createdAt: a.createdAt.toISOString(),
        })),
      }}
    />
  );
}
