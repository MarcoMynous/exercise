import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { and, db, entitlements, eq, recipes } from "@atelier/db";
import { auth } from "@/lib/auth";
import { getRecipeBySlug, type RecipeItem } from "@/lib/member-data";
import { RecipeDetailView } from "@/components/member/cookbook/RecipeDetailView";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const { slug } = await params;

  const [[dbRecipe], userEntitlements] = await Promise.all([
    db
      .select()
      .from(recipes)
      .where(and(eq(recipes.slug, slug), eq(recipes.status, "published")))
      .limit(1),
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

  let recipe: RecipeItem | undefined;
  let isUnlocked = false;

  if (dbRecipe) {
    const isSingleUnlocked = userEntitlements.some(
      (e) =>
        e.type === "single_recipe" &&
        (e.targetId === dbRecipe.id || e.targetId === dbRecipe.slug)
    );
    isUnlocked =
      dbRecipe.access === "free" || ownsFullCookbook || isSingleUnlocked;

    recipe = {
      slug: dbRecipe.slug,
      name: dbRecipe.name,
      category: (dbRecipe.category as RecipeItem["category"]) || "Lunch",
      prepMinutes: dbRecipe.prepMinutes,
      cookMinutes: dbRecipe.cookMinutes,
      servings: dbRecipe.servings,
      calories: dbRecipe.calories,
      proteinG: dbRecipe.proteinG,
      carbsG: dbRecipe.carbsG,
      fatG: dbRecipe.fatG,
      description: dbRecipe.description,
      access:
        dbRecipe.access === "free"
          ? "free"
          : isUnlocked
            ? "unlocked"
            : "locked",
      priceNgn: dbRecipe.priceNgn,
      image: dbRecipe.image,
      ingredients: isUnlocked ? (dbRecipe.ingredients ?? []) : [],
      steps: isUnlocked ? (dbRecipe.steps ?? []) : [],
      coachNote: isUnlocked ? dbRecipe.coachNote : "",
    };
  } else {
    const fallback = getRecipeBySlug(slug);
    if (!fallback) notFound();
    isUnlocked =
      fallback.access === "free" ||
      fallback.access === "unlocked" ||
      ownsFullCookbook;
    recipe = fallback;
  }

  return <RecipeDetailView recipe={recipe} isUnlocked={isUnlocked} />;
}
