import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { BookOpen, Dumbbell, Home, TrendingUp, User } from "lucide-react";
import { db, eq, memberProfiles, user } from "@atelier/db";
import { auth } from "@/lib/auth";
import { BRAND } from "@/lib/landing-data";
import { SignOutButton } from "@/components/auth/SignOutButton";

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

  return (
    <div className="flex min-h-dvh flex-col bg-cream pb-20 text-ink">
      {/* Top Member Header */}
      <header className="border-b border-sand/50 bg-cream/95">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-5">
          <span className="font-serif text-[22px] font-semibold tracking-[0.04em] text-burgundy">
            {BRAND.name}
          </span>
          <SignOutButton />
        </div>
      </header>

      {/* Main Mobile-First Member Dashboard */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-8">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-olive">
          MEMBER DASHBOARD
        </p>
        <h1 className="mt-2 font-serif text-[36px] font-medium leading-tight text-burgundy">
          Welcome back,{" "}
          <span className="italic font-normal">{firstName}.</span>
        </h1>
        <p className="mt-2 text-[14.5px] text-ink-secondary">
          {dbUser.primaryGoal ? (
            <>
              Current focus:{" "}
              <span className="font-semibold text-ink">
                {dbUser.primaryGoal}
              </span>
            </>
          ) : (
            <>
              Signed in as{" "}
              <span className="font-medium text-ink">{dbUser.email}</span>
            </>
          )}
        </p>

        {/* Personalized Baseline Strip */}
        {(profile?.trainingExperience || profile?.trainingFrequency) && (
          <div className="mt-5 flex flex-wrap gap-2">
            {profile.trainingExperience && (
              <span className="rounded bg-light-sand px-3 py-1 text-[12px] font-medium capitalize text-ink">
                {profile.trainingExperience}
              </span>
            )}
            {profile.trainingLocation && (
              <span className="rounded bg-light-sand px-3 py-1 text-[12px] font-medium capitalize text-ink">
                Trains: {profile.trainingLocation}
              </span>
            )}
            {profile.trainingFrequency && (
              <span className="rounded bg-olive-soft px-3 py-1 text-[12px] font-medium text-olive">
                {profile.trainingFrequency.replace("_", " ")} / week
              </span>
            )}
          </div>
        )}

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-sand/60 bg-white p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-burgundy">
              TRAINING
            </p>
            <h2 className="mt-2 font-serif text-[24px] font-medium text-ink">
              Workouts &amp; Coaching
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
              Your Dream Body cohorts and Personal Coaching plans will appear
              here once unlocked.
            </p>
          </div>

          <div className="rounded-xl border border-sand/60 bg-white p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-olive">
              COOKBOOK
            </p>
            <h2 className="mt-2 font-serif text-[24px] font-medium text-ink">
              Nourishing Recipes
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
              Free preview recipes and your unlocked dishes will live in your
              Cookbook tab.
            </p>
          </div>
        </div>
      </main>

      {/* Mobile 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Member navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-sand/60 bg-white/95 backdrop-blur-sm"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-5 py-2.5 text-center text-[11px] font-medium">
          <span className="flex flex-col items-center gap-1 font-semibold text-burgundy">
            <Home className="h-4 w-4" />
            Home
          </span>
          <span className="flex flex-col items-center gap-1 text-ink-muted">
            <Dumbbell className="h-4 w-4" />
            Training
          </span>
          <span className="flex flex-col items-center gap-1 text-ink-muted">
            <BookOpen className="h-4 w-4" />
            Cookbook
          </span>
          <span className="flex flex-col items-center gap-1 text-ink-muted">
            <TrendingUp className="h-4 w-4" />
            Progress
          </span>
          <span className="flex flex-col items-center gap-1 text-ink-muted">
            <User className="h-4 w-4" />
            Profile
          </span>
        </div>
      </nav>
    </div>
  );
}
