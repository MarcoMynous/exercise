import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { and, db, entitlements, eq } from "@atelier/db";
import { auth } from "@/lib/auth";
import { getRecipeBySlug } from "@/lib/member-data";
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
  const recipe = getRecipeBySlug(slug);
  if (!recipe) {
    notFound();
  }

  const activeCookbookEntitlement = await db
    .select()
    .from(entitlements)
    .where(
      and(
        eq(entitlements.userId, session.user.id),
        eq(entitlements.type, "cookbook_full"),
        eq(entitlements.status, "active")
      )
    )
    .limit(1);

  const isUnlocked =
    recipe.access === "free" ||
    recipe.access === "unlocked" ||
    activeCookbookEntitlement.length > 0;

  return <RecipeDetailView recipe={recipe} isUnlocked={isUnlocked} />;
}
