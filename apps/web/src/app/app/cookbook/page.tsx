import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, db, entitlements, eq } from "@atelier/db";
import { auth } from "@/lib/auth";
import { COOKBOOK_RECIPES } from "@/lib/member-data";
import { CookbookLibrary } from "@/components/member/cookbook/CookbookLibrary";

export default async function CookbookPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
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

  return (
    <CookbookLibrary
      recipes={COOKBOOK_RECIPES}
      ownsFullCookbook={activeCookbookEntitlement.length > 0}
    />
  );
}
