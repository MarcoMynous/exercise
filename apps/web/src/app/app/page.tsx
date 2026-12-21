import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { db, eq, memberProfiles, user } from "@atelier/db";
import { auth } from "@/lib/auth";
import { TodayWorkoutCard } from "@/components/member/TodayWorkoutCard";
import { WeeklyScheduleCard } from "@/components/member/WeeklyScheduleCard";
import { DashboardCookbookCard } from "@/components/member/DashboardCookbookCard";
import { ProgressSummaryCard } from "@/components/member/ProgressSummaryCard";
import { CoachMessageCard } from "@/components/member/CoachMessageCard";

export default async function MemberHomePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const [dbUserRows, profileRows] = await Promise.all([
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
      .select()
      .from(memberProfiles)
      .where(eq(memberProfiles.userId, session.user.id))
      .limit(1),
  ]);

  const dbUser = dbUserRows[0];

  // First-time user → Onboarding; Returning user → Dashboard
  if (!dbUser?.onboardingCompleted) {
    redirect("/app/onboarding");
  }

  const profile = profileRows[0];
  const firstName =
    dbUser.name?.trim().split(" ")[0] ||
    session.user.email.split("@")[0] ||
    "Member";

  const experienceLabel = profile?.trainingExperience
    ? profile.trainingExperience.toUpperCase()
    : "ALL LEVELS";

  return (
    <div className="space-y-8 pb-6">
      {/* Editorial Secondary Header Bar: Context & Goal Focus */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-burgundy">
            YOUR JOURNEY &middot; ACTIVE
          </p>
          <h2 className="mt-1 font-serif text-[36px] font-medium leading-tight text-ink sm:text-[42px]">
            Good to see you,{" "}
            <span className="italic font-normal text-burgundy">
              {firstName}.
            </span>
          </h2>
          <p className="mt-1 text-[14.5px] text-ink-secondary">
            {dbUser.primaryGoal
              ? `Primary Focus: ${dbUser.primaryGoal}`
              : "Train at your pace. Stay consistent."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-2 rounded-lg bg-olive-soft px-3.5 py-2 text-[13px] font-semibold text-olive">
            <CheckCircle2 className="h-4 w-4" />
            Program On Track
          </span>
          <div className="hidden text-right lg:block">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              WEEKLY CHECK-IN
            </p>
            <p className="text-[13px] font-semibold text-ink">
              Every Sunday
            </p>
          </div>
        </div>
      </div>

      {/* Asymmetric 12-Column Editorial Grid (7 Left / 5 Right) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN (Span 7) */}
        <div className="flex flex-col gap-8 lg:col-span-7">
          <TodayWorkoutCard experienceLabel={experienceLabel} />
          <WeeklyScheduleCard />
          <DashboardCookbookCard />
        </div>

        {/* RIGHT COLUMN (Span 5) */}
        <div className="flex flex-col gap-8 lg:col-span-5">
          <ProgressSummaryCard
            startingWeightKg={profile?.startingWeightKg ?? null}
            trainingFrequency={profile?.trainingFrequency ?? null}
            trainingLocation={profile?.trainingLocation ?? null}
          />
          <CoachMessageCard firstName={firstName} />
        </div>
      </div>
    </div>
  );
}
