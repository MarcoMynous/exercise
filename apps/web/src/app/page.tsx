import { businessSettings, db, eq } from "@atelier/db";
import { LandingPage } from "@/components/landing/LandingPage";

export const revalidate = 60;

export default async function HomePage() {
  let heroHeadline: string | undefined;
  let heroSubcopy: string | undefined;

  try {
    const [row] = await db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.key, "landing_content"))
      .limit(1);

    if (row?.value) {
      if (typeof row.value.heroHeadline === "string" && row.value.heroHeadline.trim()) {
        heroHeadline = row.value.heroHeadline.trim();
      }
      if (typeof row.value.heroSubcopy === "string" && row.value.heroSubcopy.trim()) {
        heroSubcopy = row.value.heroSubcopy.trim();
      }
    }
  } catch {
    // Graceful fallback to default editorial copy if DB is unreachable during build
  }

  return (
    <LandingPage heroHeadline={heroHeadline} heroSubcopy={heroSubcopy} />
  );
}
