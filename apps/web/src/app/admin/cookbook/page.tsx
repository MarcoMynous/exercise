import { db, desc, recipes } from "@atelier/db";
import { AdminCookbookManager } from "@/components/admin/AdminCookbookManager";

export default async function AdminCookbookPage() {
  const rows = await db
    .select()
    .from(recipes)
    .orderBy(desc(recipes.updatedAt));

  return (
    <AdminCookbookManager
      recipes={rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        category: (r.category as "Breakfast" | "Lunch" | "Dinner" | "Snacks" | "Smoothies") || "Lunch",
        description: r.description,
        prepMinutes: r.prepMinutes,
        cookMinutes: r.cookMinutes,
        servings: r.servings,
        calories: r.calories,
        proteinG: r.proteinG,
        carbsG: r.carbsG,
        fatG: r.fatG,
        access: r.access === "free" ? "free" : "locked",
        priceNgn: r.priceNgn,
        status:
          r.status === "draft" || r.status === "archived"
            ? r.status
            : "published",
        includedInFullCookbook: r.includedInFullCookbook,
        image: r.image,
        ingredients: r.ingredients ?? [],
        coachNote: r.coachNote,
      }))}
    />
  );
}
