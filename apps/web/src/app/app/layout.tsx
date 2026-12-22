import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, db, entitlements, eq, user } from "@atelier/db";
import { auth } from "@/lib/auth";
import { resolveAccessTrack } from "@/lib/onboarding";
import { MemberShell } from "@/components/member/shell/MemberShell";

export default async function MemberAppLayout({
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

  const [[dbUser], activeEntitlements] = await Promise.all([
    db
      .select({
        name: user.name,
        email: user.email,
        role: user.role,
      })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1),
    db
      .select({ type: entitlements.type })
      .from(entitlements)
      .where(
        and(
          eq(entitlements.userId, session.user.id),
          eq(entitlements.status, "active")
        )
      ),
  ]);

  const fullName =
    dbUser?.name?.trim() || session.user.email.split("@")[0] || "Member";

  const track = resolveAccessTrack(activeEntitlements.map((e) => e.type));
  const accessSummary =
    track === "bundle"
      ? "Training + Cookbook"
      : track === "cookbook"
        ? "Cookbook Member"
        : "Dream Body Member";

  const isAdmin =
    dbUser?.role === "admin" ||
    (dbUser?.email ?? session.user.email).toLowerCase() ===
      "ulonnamugochukwu@gmail.com";

  return (
    <MemberShell
      fullName={fullName}
      email={dbUser?.email ?? session.user.email}
      accessSummary={accessSummary}
      isAdmin={isAdmin}
    >
      {children}
    </MemberShell>
  );
}
