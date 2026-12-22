import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";

const DASHBOARD_RECIPES = [
  {
    id: "rec-bowl",
    slug: "protein-power-bowl",
    name: "Protein Power Bowl",
    meta: "20 min · 34g protein",
    status: "unlocked" as const,
    image: "/images/landing/cookbook-meal.jpg",
    imageAlt: "Protein Power Bowl on ceramic plate",
  },
  {
    id: "rec-oats",
    slug: "berry-overnight-oats",
    name: "Berry Overnight Oats",
    meta: "10 min · 320 kcal",
    status: "free" as const,
    image: "/images/landing/cookbook-meal.jpg",
    imageAlt: "Berry Overnight Oats in ceramic bowl",
  },
  {
    id: "rec-salmon",
    slug: "grilled-salmon-greens",
    name: "Grilled Salmon & Greens",
    meta: "25 min · 410 kcal",
    status: "locked" as const,
    priceLabel: "₦3,000",
    image: "/images/landing/cookbook-meal.jpg",
    imageAlt: "Grilled Salmon and Greens on stoneware plate",
  },
] as const;

export function CookbookPreviewGrid() {
  return (
    <section
      aria-labelledby="cookbook-section-title"
      className="flex flex-col gap-6"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="cookbook-section-title"
          className="font-serif text-[28px] font-medium leading-[34px] tracking-[-0.25px] text-deep-charcoal"
        >
          From the cookbook
        </h2>
        <Link
          href="/app/cookbook"
          className="inline-flex items-center gap-1 text-[14px] font-semibold text-burgundy transition-colors hover:text-burgundy-hover"
        >
          <span>View all</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {DASHBOARD_RECIPES.map((recipe) => (
          <Link
            key={recipe.id}
            href={`/app/cookbook/${recipe.slug}`}
            className="group flex flex-col gap-2"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-soft-mist">
              <Image
                src={recipe.image}
                alt={recipe.imageAlt}
                fill
                sizes="(max-width: 768px) 100vw, 330px"
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
            </div>

            <div className="flex items-baseline justify-between gap-2 pt-1">
              <h3 className="font-serif text-[22px] font-semibold leading-[28px] text-deep-charcoal transition-colors group-hover:text-burgundy">
                {recipe.name}
              </h3>

              {recipe.status === "locked" ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold tabular-nums text-burgundy">
                  <Lock className="h-3.5 w-3.5" />
                  {recipe.priceLabel}
                </span>
              ) : (
                <span className="shrink-0 text-[12px] font-medium text-dark-forest">
                  {recipe.status === "free" ? "Free" : "Unlocked"}
                </span>
              )}
            </div>

            <p className="text-[12.5px] leading-[18px] text-muted-sage">
              {recipe.meta}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
