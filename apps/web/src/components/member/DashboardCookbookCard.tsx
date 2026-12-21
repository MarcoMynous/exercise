import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Lock } from "lucide-react";
import { FEATURED_RECIPES, formatNgn } from "@/lib/landing-data";

export function DashboardCookbookCard() {
  const previewRecipes = FEATURED_RECIPES.slice(0, 2);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
            NOURISH &middot; FUEL YOUR BODY
          </p>
          <h4 className="mt-1 font-serif text-[26px] font-medium leading-tight text-ink">
            From The Cookbook
          </h4>
        </div>
        <Link
          href="/app/cookbook"
          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-burgundy transition-all hover:gap-2.5"
        >
          Explore All Recipes
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {previewRecipes.map((recipe) => {
          const isFree = recipe.access === "free";
          return (
            <Link
              key={recipe.id}
              href="/app/cookbook"
              className="group flex flex-col overflow-hidden rounded-xl border border-sand/60 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-olive/50"
            >
              <div className="relative h-44 w-full overflow-hidden bg-light-sand">
                <Image
                  src={recipe.image}
                  alt={recipe.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 35vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                {isFree ? (
                  <span className="absolute left-3 top-3 rounded bg-olive px-2.5 py-1 text-[11px] font-medium text-cream">
                    Free Recipe
                  </span>
                ) : (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded bg-cream/95 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-burgundy">
                    <Lock className="h-3 w-3" />
                    {recipe.priceNgn ? formatNgn(recipe.priceNgn) : "Paid"}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-olive">
                    {recipe.category}
                  </p>
                  <h5 className="mt-1 font-serif text-[22px] font-medium leading-snug text-ink group-hover:text-burgundy">
                    {recipe.name}
                  </h5>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-sand/40 pt-3 text-[12px]">
                  <span className="inline-flex items-center gap-1 text-ink-secondary">
                    <Clock className="h-3.5 w-3.5 text-olive" />
                    {recipe.prepTime}
                  </span>
                  <span className="font-semibold text-burgundy">
                    {isFree ? "View Recipe →" : "Unlock →"}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
