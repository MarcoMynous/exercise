import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, desc, entitlements, eq, memberProfiles, user } from "@atelier/db";
import { auth } from "@/lib/auth";
import { ProfileSettingsView } from "@/components/member/profile/ProfileSettingsView";

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const [[dbUser], [profile], userEntitlements] = await Promise.all([
    db.select().from(user).where(eq(user.id, session.user.id)).limit(1),
    db
      .select()
      .from(memberProfiles)
      .where(eq(memberProfiles.userId, session.user.id))
      .limit(1),
    db
      .select()
      .from(entitlements)
      .where(eq(entitlements.userId, session.user.id))
      .orderBy(desc(entitlements.createdAt)),
  ]);

  return (
    <ProfileSettingsView
      initialUser={{
        name: dbUser?.name ?? session.user.name ?? "Member",
        email: dbUser?.email ?? session.user.email ?? "",
        role: dbUser?.role ?? "member",
      }}
      initialProfile={{
        fitnessGoal: profile?.fitnessGoal ?? "",
        trainingExperience: profile?.trainingExperience ?? "",
        trainingLocation: profile?.trainingLocation ?? "",
        trainingFrequency: profile?.trainingFrequency ?? "",
      }}
      entitlements={userEntitlements.map((ent) => ({
        id: ent.id,
        type: ent.type,
        status: ent.status,
        startsAt: ent.startsAt.toISOString(),
        expiresAt: ent.expiresAt ? ent.expiresAt.toISOString() : null,
      }))}
    />
  );
}
