import { NextResponse } from "next/server";
import { z } from "zod";
import { db, eq, recipes } from "@atelier/db";
import { getAdminSession, logAuditEvent } from "@/lib/admin-auth";

const recipeInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(100),
  category: z.enum(["Breakfast", "Lunch", "Dinner", "Snacks", "Smoothies"]),
  description: z.string().trim().min(4).max(500),
  prepMinutes: z.number().int().min(0).max(240).default(10),
  cookMinutes: z.number().int().min(0).max(240).default(0),
  servings: z.number().int().min(1).max(20).default(1),
  calories: z.number().int().min(0).max(3000).default(300),
  proteinG: z.number().int().min(0).max(200).default(20),
  carbsG: z.number().int().min(0).max(300).default(30),
  fatG: z.number().int().min(0).max(150).default(10),
  access: z.enum(["free", "locked"]).default("locked"),
  priceNgn: z.number().int().min(0).max(500_000).default(3000),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  includedInFullCookbook: z.boolean().default(true),
  image: z.string().trim().min(1).default("/images/landing/cookbook-meal.jpg"),
  ingredients: z.array(z.string().trim().min(1)).default([]),
  steps: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        instruction: z.string().trim().min(1),
        timerMinutes: z.number().int().min(1).max(180).optional(),
      })
    )
    .default([]),
  coachNote: z.string().trim().max(400).default(""),
});

function toSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = recipeInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check recipe fields", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = `${toSlug(data.name)}-${Date.now().toString(36).slice(-4)}`;

  const [created] = await db
    .insert(recipes)
    .values({
      slug,
      name: data.name,
      category: data.category,
      description: data.description,
      prepMinutes: data.prepMinutes,
      cookMinutes: data.cookMinutes,
      servings: data.servings,
      calories: data.calories,
      proteinG: data.proteinG,
      carbsG: data.carbsG,
      fatG: data.fatG,
      access: data.access,
      priceNgn: data.access === "free" ? 0 : data.priceNgn,
      status: data.status,
      includedInFullCookbook: data.includedInFullCookbook,
      image: data.image,
      ingredients: data.ingredients,
      steps: data.steps,
      coachNote: data.coachNote,
    })
    .returning();

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "recipe.created",
    targetType: "recipe",
    targetId: created.id,
    details: `Created recipe "${created.name}" (${created.status})`,
  });

  return NextResponse.json({ ok: true, recipe: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = recipeInputSchema.extend({ id: z.string().uuid() }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid recipe update", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { id, ...updates } = parsed.data;
  const [updated] = await db
    .update(recipes)
    .set({
      ...updates,
      priceNgn: updates.access === "free" ? 0 : updates.priceNgn,
      updatedAt: new Date(),
    })
    .where(eq(recipes.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  }

  await logAuditEvent({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "recipe.updated",
    targetType: "recipe",
    targetId: updated.id,
    details: `Updated recipe "${updated.name}" (${updated.status}, ${updated.access === "free" ? "Free" : `₦${updated.priceNgn}`})`,
  });

  return NextResponse.json({ ok: true, recipe: updated });
}
