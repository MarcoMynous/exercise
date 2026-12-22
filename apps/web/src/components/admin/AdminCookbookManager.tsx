"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";

export interface AdminRecipeDTO {
  id: string;
  slug: string;
  name: string;
  category: "Breakfast" | "Lunch" | "Dinner" | "Snacks" | "Smoothies";
  description: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  access: "free" | "locked";
  priceNgn: number;
  status: "draft" | "published" | "archived";
  includedInFullCookbook: boolean;
  image: string;
  ingredients: string[];
  coachNote: string;
}

const EMPTY_RECIPE: Omit<AdminRecipeDTO, "id" | "slug"> = {
  name: "",
  category: "Lunch",
  description: "",
  prepMinutes: 10,
  cookMinutes: 10,
  servings: 1,
  calories: 380,
  proteinG: 30,
  carbsG: 35,
  fatG: 12,
  access: "locked",
  priceNgn: 3000,
  status: "published",
  includedInFullCookbook: true,
  image: "/images/landing/cookbook-meal.jpg",
  ingredients: [],
  coachNote: "",
};

export function AdminCookbookManager({
  recipes,
}: {
  recipes: AdminRecipeDTO[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft" | "archived"
  >("all");
  const [editorMode, setEditorMode] = useState<null | "create" | "edit">(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_RECIPE);
  const [ingredientsText, setIngredientsText] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(
    () =>
      recipes.filter((r) =>
        statusFilter === "all" ? true : r.status === statusFilter
      ),
    [recipes, statusFilter]
  );

  const openCreate = () => {
    setForm(EMPTY_RECIPE);
    setIngredientsText("");
    setEditingId(null);
    setEditorMode("create");
  };

  const openEdit = (r: AdminRecipeDTO) => {
    setForm({
      name: r.name,
      category: r.category,
      description: r.description,
      prepMinutes: r.prepMinutes,
      cookMinutes: r.cookMinutes,
      servings: r.servings,
      calories: r.calories,
      proteinG: r.proteinG,
      carbsG: r.carbsG,
      fatG: r.fatG,
      access: r.access,
      priceNgn: r.priceNgn,
      status: r.status,
      includedInFullCookbook: r.includedInFullCookbook,
      image: r.image,
      ingredients: r.ingredients,
      coachNote: r.coachNote,
    });
    setIngredientsText(r.ingredients.join("\n"));
    setEditingId(r.id);
    setEditorMode("edit");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const ingredients = ingredientsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/recipes", {
        method: editorMode === "edit" ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editorMode === "edit" && editingId ? { id: editingId } : {}),
          ...form,
          ingredients,
        }),
      });
      if (res.ok) {
        setEditorMode(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const publishedCount = recipes.filter((r) => r.status === "published").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
            Cookbook
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-sage">
            Create, price, and publish recipes without touching code.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover"
        >
          <Plus className="h-4 w-4" />
          New recipe
        </button>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-neutral-border bg-pure-white p-4">
          <p className="text-[12px] font-semibold text-muted-sage">Total recipes</p>
          <p className="mt-1 text-[24px] font-semibold tabular-nums text-deep-charcoal">
            {recipes.length}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-border bg-pure-white p-4">
          <p className="text-[12px] font-semibold text-muted-sage">Published</p>
          <p className="mt-1 text-[24px] font-semibold tabular-nums text-dark-forest">
            {publishedCount}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-border bg-pale-sage p-4">
          <p className="text-[12px] font-semibold text-dark-forest">
            Full Cookbook Price
          </p>
          <p className="mt-1 text-[24px] font-semibold tabular-nums text-deep-charcoal">
            ₦15,000
          </p>
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2">
        {(["all", "published", "draft", "archived"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`h-9 cursor-pointer rounded-full px-4 text-[12.5px] font-semibold capitalize ${
              statusFilter === s
                ? "bg-burgundy text-pure-white"
                : "bg-soft-mist text-muted-sage hover:text-deep-charcoal"
            }`}
          >
            {s === "all" ? "All recipes" : s}
          </button>
        ))}
      </div>

      {/* Visual Recipe Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((recipe) => (
          <div
            key={recipe.id}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-border bg-pure-white"
          >
            <div>
              <div className="relative aspect-[4/3] w-full bg-soft-mist">
                <Image
                  src={recipe.image}
                  alt={recipe.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 340px"
                  className="object-cover"
                />
                <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                    recipe.status === "published"
                      ? "bg-pure-white/95 text-dark-forest"
                      : "bg-soft-mist text-muted-sage"
                  }`}
                >
                  {recipe.status}
                </span>
              </div>
              <div className="p-4">
                <p className="text-[11.5px] font-semibold uppercase tracking-[1px] text-muted-sage">
                  {recipe.category} · {recipe.prepMinutes + recipe.cookMinutes}{" "}
                  min
                </p>
                <h2 className="mt-1 text-[17px] font-semibold text-deep-charcoal">
                  {recipe.name}
                </h2>
                <p className="mt-1 text-[13.5px] font-semibold tabular-nums text-burgundy">
                  {recipe.access === "free"
                    ? "Free preview"
                    : `₦${recipe.priceNgn.toLocaleString("en-NG")}`}
                </p>
              </div>
            </div>
            <div className="border-t border-neutral-border px-4 py-3">
              <button
                type="button"
                onClick={() => openEdit(recipe)}
                className="cursor-pointer text-[13px] font-semibold text-burgundy hover:underline"
              >
                Edit recipe →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 4-Section Recipe Editor Modal */}
      {editorMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]">
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-pure-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h2 className="text-[18px] font-semibold text-deep-charcoal">
                {editorMode === "edit" ? "Edit Recipe" : "New Recipe"}
              </h2>
              <button
                type="button"
                onClick={() => setEditorMode(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-5">
              {/* Section 1: Basic Info */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[12.5px] font-semibold">Recipe name</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12.5px] font-semibold">Category</span>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as AdminRecipeDTO["category"],
                      })
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[14px]"
                  >
                    {["Breakfast", "Lunch", "Dinner", "Snacks", "Smoothies"].map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      )
                    )}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[12.5px] font-semibold">Description</span>
                <textarea
                  rows={2}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="rounded-[9px] border border-neutral-border p-3 text-[13.5px]"
                />
              </label>

              {/* Section 2: Ingredients */}
              <label className="flex flex-col gap-1">
                <span className="text-[12.5px] font-semibold">
                  Ingredients (one per line)
                </span>
                <textarea
                  rows={4}
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  placeholder="150g lean chicken breast&#10;100g cooked quinoa"
                  className="rounded-[9px] border border-neutral-border p-3 text-[13.5px]"
                />
              </label>

              {/* Section 3: Nutrition */}
              <div className="grid grid-cols-4 gap-3">
                {(
                  [
                    { label: "Calories", key: "calories" },
                    { label: "Protein (g)", key: "proteinG" },
                    { label: "Carbs (g)", key: "carbsG" },
                    { label: "Fat (g)", key: "fatG" },
                  ] as const
                ).map((field) => (
                  <label key={field.key} className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-muted-sage">
                      {field.label}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={form[field.key]}
                      onChange={(e) =>
                        setForm({ ...form, [field.key]: Number(e.target.value) })
                      }
                      className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px] tabular-nums"
                    />
                  </label>
                ))}
              </div>

              {/* Section 4: Pricing & Publishing */}
              <div className="grid grid-cols-1 gap-3 rounded-xl bg-soft-mist p-4 sm:grid-cols-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold">Access</span>
                  <select
                    value={form.access}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        access: e.target.value as "free" | "locked",
                      })
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[13.5px]"
                  >
                    <option value="free">Free preview</option>
                    <option value="locked">Paid (individual / cookbook)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold">
                    Single price (₦)
                  </span>
                  <input
                    type="number"
                    min={0}
                    disabled={form.access === "free"}
                    value={form.access === "free" ? 0 : form.priceNgn}
                    onChange={(e) =>
                      setForm({ ...form, priceNgn: Number(e.target.value) })
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[14px] tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold">Status</span>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as
                          | "draft"
                          | "published"
                          | "archived",
                      })
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[13.5px]"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditorMode(null)}
                  className="h-10 rounded-[9px] border border-neutral-border px-4 text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white"
                >
                  {saving ? "Saving..." : "Save Recipe"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
