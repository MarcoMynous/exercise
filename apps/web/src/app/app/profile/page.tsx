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
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
            PROFILE &amp; ACCESS
          </span>
          <h1 className="font-serif text-[34px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
            Account Details
          </h1>
        </div>
        <SignOutButton />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-2.5 rounded-2xl border border-neutral-border bg-pure-white p-6">
          <p className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
            MEMBER IDENTITY
          </p>
          <p className="font-serif text-[26px] font-medium text-deep-charcoal">
            {dbUser?.name || "Member"}
          </p>
          <p className="text-[14px] text-muted-sage">{dbUser?.email}</p>
          <span className="inline-block rounded-full bg-pale-sage px-3 py-1 text-[12px] font-medium text-dark-forest">
            Role: {dbUser?.role || "member"}
          </span>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-neutral-border bg-pure-white p-6">
          <p className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
            ONBOARDING PREFERENCES
          </p>
          <p className="text-[14px] text-deep-charcoal">
            <strong>Goal:</strong> {profile?.fitnessGoal || "Not set"}
          </p>
          <p className="text-[14px] capitalize text-deep-charcoal">
            <strong>Experience:</strong>{" "}
            {profile?.trainingExperience || "Not set"}
          </p>
          <p className="text-[14px] capitalize text-deep-charcoal">
            <strong>Location:</strong> {profile?.trainingLocation || "Not set"}
          </p>
          <p className="text-[14px] text-deep-charcoal">
            <strong>Weekly Frequency:</strong>{" "}
            {profile?.trainingFrequency?.replace("_", " ") || "Not set"}
          </p>
        </div>
      </div>
    </div>
  );
}
