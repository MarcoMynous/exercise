import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, eq, memberProfiles, user } from "@atelier/db";
import { auth } from "@/lib/auth";
import { SignOutButton } from "@/components/auth/SignOutButton";

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const [[dbUser], [profile]] = await Promise.all([
    db.select().from(user).where(eq(user.id, session.user.id)).limit(1),
    db
      .select()
      .from(memberProfiles)
      .where(eq(memberProfiles.userId, session.user.id))
      .limit(1),
  ]);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-burgundy">
            PROFILE &amp; ACCESS
          </p>
          <h2 className="mt-1 font-serif text-[36px] font-medium leading-tight text-ink">
            Account{" "}
            <span className="italic font-normal text-burgundy">Details</span>
          </h2>
        </div>
        <SignOutButton />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-sand/60 bg-white p-6 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            MEMBER IDENTITY
          </p>
          <p className="font-serif text-[26px] font-medium text-ink">
            {dbUser?.name || "Member"}
          </p>
          <p className="text-[14.5px] text-ink-secondary">{dbUser?.email}</p>
          <span className="inline-block rounded bg-olive-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-olive">
            Role: {dbUser?.role || "member"}
          </span>
        </div>

        <div className="rounded-xl border border-sand/60 bg-white p-6 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            ONBOARDING PREFERENCES
          </p>
          <p className="text-[14.5px] text-ink">
            <strong>Goal:</strong> {profile?.fitnessGoal || "Not set"}
          </p>
          <p className="text-[14.5px] text-ink capitalize">
            <strong>Experience:</strong>{" "}
            {profile?.trainingExperience || "Not set"}
          </p>
          <p className="text-[14.5px] text-ink capitalize">
            <strong>Location:</strong> {profile?.trainingLocation || "Not set"}
          </p>
          <p className="text-[14.5px] text-ink">
            <strong>Weekly Frequency:</strong>{" "}
            {profile?.trainingFrequency?.replace("_", " ") || "Not set"}
          </p>
        </div>
      </div>
    </div>
  );
}
