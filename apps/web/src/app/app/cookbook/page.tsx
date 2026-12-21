import Image from "next/image";
import { Clock, Lock } from "lucide-react";
import { FEATURED_RECIPES, formatNgn } from "@/lib/landing-data";

export default function CookbookPage() {
  return (
    <div className="space-y-7">
      <div>
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-olive">
          THE COOKBOOK
        </p>
        <h2 className="mt-1 font-serif text-[36px] font-medium leading-tight text-ink">
          Nourishing{" "}
          <span className="italic font-normal text-burgundy">Recipes</span>
        </h2>
        <p className="mt-2 text-[15px] text-ink-secondary">
          Enjoy free preview recipes immediately, unlock individual recipes one
          at a time, or unlock the complete 50+ recipe collection once.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURED_RECIPES.map((recipe) => {
          const isFree = recipe.access === "free";
          return (
            <article
              key={recipe.id}
              className="flex flex-col overflow-hidden rounded-xl border border-sand/60 bg-white"
            >
              <div className="relative aspect-[4/3.4] w-full overflow-hidden bg-light-sand">
                <Image
                  src={recipe.image}
                  alt={recipe.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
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
                  <h3 className="mt-1 font-serif text-[21px] font-medium text-ink">
                    {recipe.name}
                  </h3>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-sand/40 pt-3 text-[12px]">
                  <span className="inline-flex items-center gap-1 text-ink-secondary">
                    <Clock className="h-3.5 w-3.5 text-olive" />
                    {recipe.prepTime}
                  </span>
                  <span className="font-semibold text-burgundy">
                    {isFree ? "Open" : "Unlock"}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
