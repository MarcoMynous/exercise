import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, eq, memberProfiles, user } from "@atelier/db";
import { auth } from "@/lib/auth";
import { BRAND } from "@/lib/landing-data";
import {
  WEIGHT_LOSS_GOAL,
  type OnboardingData,
} from "@/lib/onboarding";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

export const metadata: Metadata = {
  title: `Fitness Assessment — ${BRAND.name}`,
  description:
    "A quick 2-minute fitness assessment to personalize your Dream Body training and nutrition plan.",
};

export default async function OnboardingPage() {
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

  if (dbUser?.onboardingCompleted) {
    redirect("/app");
  }

  const initialData: OnboardingData = {
    fitnessGoal: profile?.fitnessGoal ?? WEIGHT_LOSS_GOAL.value,
    focusAreas: Array.isArray(profile?.focusAreas) ? profile.focusAreas : [],
    age: profile?.age ? String(profile.age) : "",
    gender: profile?.gender ?? "",
    startingWeightKg: profile?.startingWeightKg ?? "",
    heightCm: profile?.heightCm ?? "",
    activityLevel: profile?.activityLevel ?? "",
    trainingExperience:
      profile?.trainingExperience === "experienced"
        ? "advanced"
        : (profile?.trainingExperience ?? ""),
    trainingLocation: profile?.trainingLocation ?? "",
    injuriesNotes: profile?.injuriesNotes ?? "",
    foodAllergies: profile?.foodAllergies ?? "",
    locationCountry: profile?.locationCountry ?? "Nigeria",
    cuisinePreference: profile?.cuisinePreference ?? "",
    dietaryPreference: profile?.dietaryPreference ?? "No restrictions",
    lastCompletedStep: profile?.lastCompletedStep ?? 0,
  };

  const displayName =
    dbUser?.name?.trim().split(" ")[0] ||
    session.user.email.split("@")[0] ||
    "there";

  return <OnboardingFlow firstName={displayName} initialData={initialData} />;
}
