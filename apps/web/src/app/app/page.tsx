import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, eq, memberProfiles, user } from "@atelier/db";
import { auth } from "@/lib/auth";
import { PersonalWelcome } from "@/components/member/home/PersonalWelcome";
import { TodayTrainingBanner } from "@/components/member/home/TodayTrainingBanner";
import { WeeklyActivityStrip } from "@/components/member/home/WeeklyActivityStrip";
import { ActiveProgramCard } from "@/components/member/home/ActiveProgramCard";
import { WeeklyCheckInBanner } from "@/components/member/home/WeeklyCheckInBanner";
import { CookbookPreviewGrid } from "@/components/member/home/CookbookPreviewGrid";
import { CreatorNoteFooter } from "@/components/member/home/CreatorNoteFooter";

export default async function MemberHomePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const [[dbUser], [profile]] = await Promise.all([
    db
      .select({
        name: user.name,
        email: user.email,
        onboardingCompleted: user.onboardingCompleted,
        primaryGoal: user.primaryGoal,
      })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1),
    db
      .select({
        trainingFrequency: memberProfiles.trainingFrequency,
      })
      .from(memberProfiles)
      .where(eq(memberProfiles.userId, session.user.id))
      .limit(1),
  ]);

  // First-time user → Onboarding; Returning user → Dashboard
  if (!dbUser?.onboardingCompleted) {
    redirect("/app/onboarding");
  }

  const firstName =
    dbUser.name?.trim().split(" ")[0] ||
    session.user.email.split("@")[0] ||
    "Member";

  const weeklyTargetLabel = profile?.trainingFrequency
    ? profile.trainingFrequency.replace("_days", "").replace("_plus", "+")
    : "4";

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      {/* Section A — Personal Welcome */}
      <PersonalWelcome
        firstName={firstName}
        primaryGoal={dbUser.primaryGoal ?? null}
      />

      {/* Quick Access Bar: Personal Coaching Hub & All Programs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-soft-sage/70 bg-pale-sage/70 px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-dark-forest">
            PERSONAL COACHING
          </p>
          <p className="mt-0.5 text-[14px] font-medium text-deep-charcoal">
            Access your Workout Guide, AI Meal Guide &amp; Grocery List, Progress, and Weekly Check-in.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/app/coaching"
            className="inline-flex h-10 items-center rounded-[10px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
          >
            Open Coaching Hub →
          </Link>
          <Link
            href="/app/choose-program"
            className="inline-flex h-10 items-center rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[13px] font-semibold text-deep-charcoal transition-colors hover:bg-soft-mist"
          >
            All Programs
          </Link>
        </div>
      </div>

      {/* Section B — Today's Training (Pale Sage Split) */}
      <TodayTrainingBanner />

      {/* Sections C & D — Weekly Activity + Active Program */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <WeeklyActivityStrip weeklyTargetLabel={weeklyTargetLabel} />
        <ActiveProgramCard />
      </div>

      {/* Section E — Weekly Check-In */}
      <WeeklyCheckInBanner />

      {/* Section F — From the Cookbook (3 Editorial Recipe Cards) */}
      <CookbookPreviewGrid />

      {/* Section G — Creator's Note */}
      <CreatorNoteFooter />
    </div>
  );
}
