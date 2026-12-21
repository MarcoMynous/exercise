import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, db, entitlements, eq, memberProfiles, user } from "@atelier/db";
import { auth } from "@/lib/auth";
import { BRAND } from "@/lib/landing-data";
import { resolveAccessTrack, type OnboardingData } from "@/lib/onboarding";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

export const metadata: Metadata = {
  title: `Personalize Your Journey — ${BRAND.name}`,
  description:
    "A short 1–2 minute onboarding to personalize your Dream Body training and nutrition experience.",
};

export default async function OnboardingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const [dbUser] = await db
    .select({
      name: user.name,
      email: user.email,
      onboardingCompleted: user.onboardingCompleted,
    })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);

  // Onboarding happens only once — returning members go straight to dashboard
  if (dbUser?.onboardingCompleted) {
    redirect("/app");
  }

  const [activeEntitlements, profileRows] = await Promise.all([
    db
      .select({ type: entitlements.type })
      .from(entitlements)
      .where(
        and(
          eq(entitlements.userId, session.user.id),
          eq(entitlements.status, "active")
        )
      ),
    db
      .select()
      .from(memberProfiles)
      .where(eq(memberProfiles.userId, session.user.id))
      .limit(1),
  ]);

  const track = resolveAccessTrack(activeEntitlements.map((e) => e.type));
  const profile = profileRows[0];

  const initialData: OnboardingData = {
    fitnessGoal: profile?.fitnessGoal ?? "",
    startingWeightKg: profile?.startingWeightKg ?? "",
    heightCm: profile?.heightCm ?? "",
    startingWaistCm: profile?.startingWaistCm ?? "",
    trainingExperience: profile?.trainingExperience ?? "",
    trainingLocation: profile?.trainingLocation ?? "",
    trainingFrequency: profile?.trainingFrequency ?? "",
    startingPhotoKey: profile?.startingPhotoKey ?? "",
    lastCompletedStep: profile?.lastCompletedStep ?? 0,
  };

  const displayName =
    dbUser?.name?.trim().split(" ")[0] ||
    session.user.email.split("@")[0] ||
    "there";

  return (
    <OnboardingFlow
      firstName={displayName}
      track={track}
      initialData={initialData}
    />
  );
}
