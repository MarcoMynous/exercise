import Image from "next/image";
import { Lock } from "lucide-react";
import { FEATURED_RECIPES, formatNgn } from "@/lib/landing-data";

export default function CookbookPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
          THE COOKBOOK
        </span>
        <h1 className="font-serif text-[34px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
          Nourishing Recipes
        </h1>
        <p className="text-[15.5px] text-muted-sage">
          Enjoy free preview recipes right away, unlock individual dishes one at
          a time, or unlock the full 50+ recipe collection once.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURED_RECIPES.map((recipe) => {
          const isFree = recipe.access === "free";
          return (
            <article key={recipe.id} className="group flex flex-col gap-2">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-soft-mist">
                <Image
                  src={recipe.image}
                  alt={recipe.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 330px"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-2 pt-1">
                <h2 className="font-serif text-[22px] font-semibold leading-[28px] text-deep-charcoal group-hover:text-burgundy">
                  {recipe.name}
                </h2>
                {isFree ? (
                  <span className="shrink-0 text-[12px] font-medium text-dark-forest">
                    Free
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold tabular-nums text-burgundy">
                    <Lock className="h-3.5 w-3.5" />
                    {recipe.priceNgn ? formatNgn(recipe.priceNgn) : "Paid"}
                  </span>
                )}
              </div>
              <p className="text-[12.5px] text-muted-sage">
                {recipe.category} &middot; {recipe.prepTime}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
