import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, asc, db, entitlements, eq, recipes } from "@atelier/db";
import { auth } from "@/lib/auth";
import { COOKBOOK_RECIPES, type RecipeItem } from "@/lib/member-data";
import { CookbookLibrary } from "@/components/member/cookbook/CookbookLibrary";

export default async function CookbookPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const [dbRecipes, userEntitlements] = await Promise.all([
    db
      .select()
      .from(recipes)
      .where(eq(recipes.status, "published"))
      .orderBy(asc(recipes.createdAt)),
    db
      .select({ type: entitlements.type, targetId: entitlements.targetId })
      .from(entitlements)
      .where(
        and(
          eq(entitlements.userId, session.user.id),
          eq(entitlements.status, "active")
        )
      ),
  ]);

  const ownsFullCookbook = userEntitlements.some(
    (e) => e.type === "cookbook_full"
  );
  const unlockedSingleTargets = new Set(
    userEntitlements
      .filter((e) => e.type === "single_recipe" && e.targetId)
      .map((e) => e.targetId as string)
  );

  const mapped: RecipeItem[] =
    dbRecipes.length > 0
      ? dbRecipes.map((r) => {
          const isSingleUnlocked =
            unlockedSingleTargets.has(r.id) || unlockedSingleTargets.has(r.slug);
          return {
            slug: r.slug,
            name: r.name,
            category:
              (r.category as RecipeItem["category"]) || "Lunch",
            prepMinutes: r.prepMinutes,
            cookMinutes: r.cookMinutes,
            servings: r.servings,
            calories: r.calories,
            proteinG: r.proteinG,
            carbsG: r.carbsG,
            fatG: r.fatG,
            description: r.description,
            access:
              r.access === "free"
                ? "free"
                : ownsFullCookbook || isSingleUnlocked
                  ? "unlocked"
                  : "locked",
            priceNgn: r.priceNgn,
            image: r.image,
            ingredients: r.ingredients ?? [],
            steps: r.steps ?? [],
            coachNote: r.coachNote,
          };
        })
      : COOKBOOK_RECIPES;

  return (
    <CookbookLibrary recipes={mapped} ownsFullCookbook={ownsFullCookbook} />
  );
}
