import {
  db,
  desc,
  entitlements,
  memberProfiles,
  payments,
  programEnrollments,
  trainingPrograms,
  user,
} from "@atelier/db";
import { MembersDirectory } from "@/components/admin/MembersDirectory";

export default async function AdminMembersPage() {
  const [users, profiles, allEntitlements, allEnrollments, allPrograms, allPayments] =
    await Promise.all([
      db.select().from(user).orderBy(desc(user.createdAt)),
      db.select().from(memberProfiles),
      db.select().from(entitlements),
      db.select().from(programEnrollments),
      db.select().from(trainingPrograms),
      db.select().from(payments),
    ]);

  const profileMap = new Map(profiles.map((p) => [p.userId, p]));
  const programMap = new Map(allPrograms.map((p) => [p.id, p.title]));

  const rows = users.map((u) => {
    const profile = profileMap.get(u.id);
    const activeEnts = allEntitlements
      .filter((e) => e.userId === u.id && e.status === "active")
      .map((e) => e.type.replace(/_/g, " "));
    const enrolledNames = allEnrollments
      .filter((e) => e.userId === u.id)
      .map((e) => programMap.get(e.programId) || "Training Program");

    const combined = Array.from(new Set([...enrolledNames, ...activeEnts]));
    const totalPaid = allPayments
      .filter((p) => p.userId === u.id && p.status === "successful")
      .reduce((sum, p) => sum + p.amountNgn, 0);

    return {
      id: u.id,
      name: u.name || "Member",
      email: u.email,
      role: u.role || "member",
      whatsappNumber: profile?.whatsappNumber ?? null,
      onboardingCompleted: Boolean(u.onboardingCompleted),
      accessSummary: combined.length > 0 ? combined.join(" + ") : "Preview Access",
      totalPaidNgn: totalPaid,
      status:
        u.role === "admin"
          ? ("Admin" as const)
          : combined.length > 0
            ? ("Active" as const)
            : ("Preview" as const),
      createdAt: u.createdAt.toISOString(),
    };
  });

  return <MembersDirectory members={rows} />;
}
