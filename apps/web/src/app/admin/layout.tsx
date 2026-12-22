import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import {
  checkInReviews,
  db,
  desc,
  progressMetrics,
  recipes,
  trainingPrograms,
  user,
} from "@atelier/db";
import { auth } from "@/lib/auth";
import { getAdminSession } from "@/lib/admin-auth";
import {
  AdminShell,
  type GlobalSearchItem,
} from "@/components/admin/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const admin = await getAdminSession();

  if (!admin) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-soft-mist px-5">
        <div className="max-w-md rounded-2xl border border-neutral-border bg-pure-white p-8 text-center">
          <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
            ACCESS RESTRICTED
          </span>
          <h1 className="mt-2 font-serif text-[30px] font-medium text-deep-charcoal">
            Admin workspace only
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-muted-sage">
            This area is reserved for Dream Body administrators and coaches.
            Your member dashboard is ready whenever you need it.
          </p>
          <div className="mt-6">
            <Link
              href="/app"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-burgundy px-6 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover"
            >
              Return to Member App
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [metricsRows, reviewRows, memberRows, programRows, recipeRows] =
    await Promise.all([
      db
        .select({ id: progressMetrics.id })
        .from(progressMetrics),
      db
        .select({ metricId: checkInReviews.metricId })
        .from(checkInReviews),
      db
        .select({ id: user.id, name: user.name, email: user.email })
        .from(user)
        .orderBy(desc(user.createdAt))
        .limit(40),
      db
        .select({ id: trainingPrograms.id, title: trainingPrograms.title, durationLabel: trainingPrograms.durationLabel })
        .from(trainingPrograms),
      db
        .select({ id: recipes.id, name: recipes.name, category: recipes.category })
        .from(recipes),
    ]);

  const reviewedIds = new Set(reviewRows.map((r) => r.metricId));
  const pendingCheckInsCount = metricsRows.filter(
    (m) => !reviewedIds.has(m.id)
  ).length;

  const searchItems: GlobalSearchItem[] = [
    ...memberRows.map((m) => ({
      id: m.id,
      label: m.name || m.email,
      sublabel: m.email,
      type: "Member" as const,
      href: `/admin/members/${m.id}`,
    })),
    ...programRows.map((p) => ({
      id: p.id,
      label: p.title,
      sublabel: p.durationLabel,
      type: "Program" as const,
      href: "/admin/training",
    })),
    ...recipeRows.map((r) => ({
      id: r.id,
      label: r.name,
      sublabel: r.category,
      type: "Recipe" as const,
      href: "/admin/cookbook",
    })),
  ];

  return (
    <AdminShell
      admin={admin}
      pendingCheckInsCount={pendingCheckInsCount}
      searchItems={searchItems}
    >
      {children}
    </AdminShell>
  );
}
