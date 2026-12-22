"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Lock, Search, Sparkles, X } from "lucide-react";
import type { RecipeItem } from "@/lib/member-data";

const CATEGORIES = [
  "All Recipes",
  "Breakfast",
  "Lunch",
  "Dinner",
  "Snacks",
  "Smoothies",
] as const;

type CategoryFilter = (typeof CATEGORIES)[number];
type AccessFilter = "all" | "my" | "free";

interface CookbookLibraryProps {
  recipes: RecipeItem[];
  ownsFullCookbook: boolean;
}

function formatNgn(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

export function CookbookLibrary({
  recipes,
  ownsFullCookbook,
}: CookbookLibraryProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All Recipes");
  const [accessFilter, setAccessFilter] = useState<AccessFilter>("all");
  const [showFullCookbookModal, setShowFullCookbookModal] = useState(false);

  const resolvedRecipes = useMemo(() => {
    return recipes.map((recipe) => ({
      ...recipe,
      effectiveAccess:
        ownsFullCookbook && recipe.access === "locked"
          ? ("unlocked" as const)
          : recipe.access,
    }));
  }, [recipes, ownsFullCookbook]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resolvedRecipes.filter((recipe) => {
      if (category !== "All Recipes" && recipe.category !== category) {
        return false;
      }
      if (accessFilter === "free" && recipe.effectiveAccess !== "free") {
        return false;
      }
      if (
        accessFilter === "my" &&
        recipe.effectiveAccess !== "unlocked" &&
        recipe.effectiveAccess !== "free"
      ) {
        return false;
      }
      if (
        q &&
        !recipe.name.toLowerCase().includes(q) &&
        !recipe.category.toLowerCase().includes(q) &&
        !recipe.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [resolvedRecipes, category, accessFilter, query]);

  const featuredRecipe = resolvedRecipes[1] ?? resolvedRecipes[0];

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header & Search */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
            THE COOKBOOK
          </span>
          <h1 className="font-serif text-[32px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
            Cookbook
          </h1>
          <p className="text-[15.5px] text-muted-sage">
            Nourish yourself, beautifully.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-sage"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find your next favourite meal..."
            aria-label="Search recipes"
            className="h-11 w-full rounded-[12px] border border-neutral-border bg-soft-mist pl-10 pr-9 text-[14px] text-deep-charcoal placeholder:text-muted-sage focus:border-burgundy focus:bg-pure-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-sage hover:text-deep-charcoal"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category & Access Filters */}
      <div className="flex flex-col gap-3">
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Recipe categories"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] shrink-0 rounded-full px-4 text-[13.5px] font-semibold transition-colors ${
                  active
                    ? "bg-burgundy text-pure-white"
                    : "bg-soft-mist text-muted-sage hover:text-deep-charcoal"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-b border-neutral-border pb-3 text-[13.5px]">
          {(
            [
              { id: "all", label: "All Recipes" },
              { id: "my", label: "My Recipes" },
              { id: "free", label: "Free Recipes" },
            ] as const
          ).map((item) => {
            const active = accessFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAccessFilter(item.id)}
                className={`min-h-[36px] font-semibold transition-colors ${
                  active
                    ? "text-burgundy underline decoration-burgundy decoration-2 underline-offset-8"
                    : "text-muted-sage hover:text-deep-charcoal"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Pale Sage Banner */}
      {!ownsFullCookbook ? (
        <section
          aria-labelledby="cookbook-collection-heading"
          className="grid grid-cols-1 overflow-hidden rounded-[16px] bg-pale-sage lg:grid-cols-12"
        >
          <div className="flex flex-col justify-between gap-5 p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-col gap-2">
              <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                THE COMPLETE COLLECTION
              </span>
              <h2
                id="cookbook-collection-heading"
                className="font-serif text-[28px] font-medium leading-tight text-deep-charcoal sm:text-[32px]"
              >
                Good food starts here.
              </h2>
              <p className="max-w-lg text-[14.5px] leading-relaxed text-deep-charcoal/85">
                Discover over 50 nourishing recipes for everyday life. One-time
                purchase for permanent access — never a recurring subscription.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setShowFullCookbookModal(true)}
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-burgundy px-6 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
              >
                Unlock Cookbook
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-[13px] font-medium text-muted-sage">
                One-time · {formatNgn(15000)}
              </span>
            </div>
          </div>
          <div className="relative min-h-[200px] lg:col-span-5">
            <Image
              src="/images/landing/cookbook-meal.jpg"
              alt="Fresh nourishing meal from the Dream Body Cookbook"
              fill
              sizes="(max-width: 1024px) 100vw, 420px"
              className="object-cover"
            />
          </div>
        </section>
      ) : featuredRecipe ? (
        <section
          aria-labelledby="featured-recipe-heading"
          className="grid grid-cols-1 overflow-hidden rounded-[16px] bg-pale-sage lg:grid-cols-12"
        >
          <div className="flex flex-col justify-between gap-4 p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[1.5px] text-dark-forest">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                EDITOR&apos;S PICK
              </span>
              <h2
                id="featured-recipe-heading"
                className="font-serif text-[28px] font-medium leading-tight text-deep-charcoal sm:text-[32px]"
              >
                {featuredRecipe.name}
              </h2>
              <p className="max-w-lg text-[14.5px] leading-relaxed text-deep-charcoal/85">
                {featuredRecipe.description}
              </p>
            </div>
            <div>
              <Link
                href={`/app/cookbook/${featuredRecipe.slug}`}
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-burgundy px-6 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
              >
                View Recipe
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="relative min-h-[200px] lg:col-span-5">
            <Image
              src={featuredRecipe.image}
              alt={featuredRecipe.name}
              fill
              sizes="(max-width: 1024px) 100vw, 420px"
              className="object-cover"
            />
          </div>
        </section>
      ) : null}

      {/* Recipe Grid — Unblurred Food Photography */}
      {filtered.length === 0 ? (
        <div className="rounded-[16px] border border-neutral-border bg-soft-mist/60 px-6 py-12 text-center">
          <p className="font-serif text-[22px] text-deep-charcoal">
            No recipes match your current filter.
          </p>
          <p className="mt-1 text-[14px] text-muted-sage">
            Try clearing your search or choosing another meal category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All Recipes");
              setAccessFilter("all");
            }}
            className="mt-4 inline-flex h-10 items-center rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[13.5px] font-semibold text-deep-charcoal hover:bg-soft-mist"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-3">
          {filtered.map((recipe) => {
            const totalMins = recipe.prepMinutes + recipe.cookMinutes;
            return (
              <Link
                key={recipe.slug}
                href={`/app/cookbook/${recipe.slug}`}
                className="group flex flex-col gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy rounded-[14px]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-soft-mist">
                  <Image
                    src={recipe.image}
                    alt={recipe.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 320px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-col gap-1 px-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-[19px] font-semibold leading-snug text-deep-charcoal transition-colors group-hover:text-burgundy sm:text-[22px]">
                      {recipe.name}
                    </h3>
                  </div>

                  <p className="text-[12.5px] text-muted-sage">
                    {totalMins} min &middot; {recipe.category} &middot;{" "}
                    <span className="tabular-nums">{recipe.proteinG}g protein</span>
                  </p>

                  <div className="pt-0.5">
                    {recipe.effectiveAccess === "free" && (
                      <span className="text-[12.5px] font-semibold text-dark-forest">
                        Free recipe
                      </span>
                    )}
                    {recipe.effectiveAccess === "unlocked" && (
                      <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-dark-forest">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Unlocked
                      </span>
                    )}
                    {recipe.effectiveAccess === "locked" && (
                      <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold tabular-nums text-burgundy">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        {recipe.priceNgn ? formatNgn(recipe.priceNgn) : "Paid"}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Full Cookbook Purchase Modal */}
      {showFullCookbookModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="full-cookbook-title"
        >
          <div className="relative w-full max-w-lg overflow-hidden rounded-[16px] bg-pure-white shadow-xl">
            <div className="relative h-44 w-full bg-soft-mist">
              <Image
                src="/images/landing/cookbook-meal.jpg"
                alt="Complete Dream Body Cookbook"
                fill
                sizes="520px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setShowFullCookbookModal(false)}
                aria-label="Close modal"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-pure-white/90 text-deep-charcoal hover:bg-pure-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-5 p-6">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
                  ONE-TIME PURCHASE · NO SUBSCRIPTION
                </span>
                <h2
                  id="full-cookbook-title"
                  className="font-serif text-[28px] font-medium leading-tight text-deep-charcoal"
                >
                  The Complete Cookbook
                </h2>
                <p className="text-[14px] leading-relaxed text-muted-sage">
                  Unlock all 50+ high-protein breakfasts, balanced lunches,
                  nourishing dinners, snacks, and smoothies with permanent
                  access in your member library.
                </p>
              </div>

              <div className="rounded-[12px] bg-pale-sage p-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-[13.5px] font-semibold text-deep-charcoal">
                    Full Cookbook Access
                  </span>
                  <span className="font-serif text-[24px] font-semibold tabular-nums text-burgundy">
                    {formatNgn(15000)}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] text-muted-sage">
                  Pay once via Paystack. Instant unlock across desktop and
                  mobile.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowFullCookbookModal(false)}
                  className="inline-flex h-12 flex-1 items-center justify-center rounded-[10px] bg-burgundy px-5 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
                >
                  Continue to Paystack Checkout
                </button>
                <button
                  type="button"
                  onClick={() => setShowFullCookbookModal(false)}
                  className="inline-flex h-12 items-center justify-center rounded-[10px] border border-neutral-border px-5 text-[14px] font-semibold text-deep-charcoal hover:bg-soft-mist"
                >
                  Not now
                </button>
              </div>
              <p className="text-center text-[12px] text-muted-sage">
                Paystack live checkout keys will activate payments here once
                connected.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
