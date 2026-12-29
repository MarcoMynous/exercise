import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  asc,
  db,
  eq,
  memberProfiles,
  programEnrollments,
  recipes,
  trainingPrograms,
  user,
} from "@atelier/db";
import { auth } from "@/lib/auth";
import { BRAND } from "@/lib/landing-data";
import { normalizeExperienceLevel } from "@/lib/onboarding";
import { ChooseProgramClient } from "@/components/onboarding/ChooseProgramClient";

export const metadata: Metadata = {
  title: `Choose Your Program — ${BRAND.name}`,
  description:
    "Explore Personal Coaching, Dream Body Programs, and The Cookbook — or head straight to your dashboard.",
};

export default async function ChooseProgramPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const [[dbUser], [profile], programs, enrollments, publishedRecipes] =
    await Promise.all([
      db
        .select({ name: user.name, email: user.email })
        .from(user)
        .where(eq(user.id, session.user.id))
        .limit(1),
      db
        .select({
          trainingExperience: memberProfiles.trainingExperience,
          locationCountry: memberProfiles.locationCountry,
          focusAreas: memberProfiles.focusAreas,
        })
        .from(memberProfiles)
        .where(eq(memberProfiles.userId, session.user.id))
        .limit(1),
      db
        .select()
        .from(trainingPrograms)
        .orderBy(asc(trainingPrograms.sortOrder)),
      db
        .select({ programId: programEnrollments.programId })
        .from(programEnrollments)
        .where(eq(programEnrollments.userId, session.user.id)),
      db
        .select({ id: recipes.id })
        .from(recipes)
        .where(eq(recipes.status, "published")),
    ]);

  const firstName =
    dbUser?.name?.trim().split(" ")[0] ||
    session.user.email.split("@")[0] ||
    "there";

  return (
    <ChooseProgramClient
      firstName={firstName}
      experienceLevel={normalizeExperienceLevel(profile?.trainingExperience)}
      locationCountry={profile?.locationCountry ?? "Nigeria"}
      focusAreas={Array.isArray(profile?.focusAreas) ? profile.focusAreas : []}
      programs={programs.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        category:
          p.category === "personal_coaching"
            ? "personal_coaching"
            : "dream_body",
        durationLabel: p.durationLabel,
        priceNgn: p.priceNgn,
        isFree: p.isFree,
        isTestUnlocked: p.isTestUnlocked,
        description: p.description,
        coverImage: p.coverImage,
      }))}
      enrolledProgramIds={enrollments.map((e) => e.programId)}
      recipeCount={Math.max(publishedRecipes.length, 50)}
    />
  );
}
