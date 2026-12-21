import Image from "next/image";
import { ArrowRight, Clock, Lock } from "lucide-react";
import { FEATURED_RECIPES, formatNgn } from "@/lib/landing-data";
import { CheckoutTriggerButton } from "./CheckoutProvider";
import { Reveal } from "./Reveal";

export function CookbookSection() {
  return (
    <section id="cookbook" className="bg-cream py-16 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <Reveal className="mx-auto max-w-[620px] text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-olive">
            NOURISH YOUR JOURNEY
          </p>
          <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-burgundy sm:text-[46px] lg:text-[54px]">
            Good food. <span className="italic font-normal">Better habits.</span>
          </h2>
          <p className="mt-4 text-[15.5px] leading-[1.65] text-ink/80 sm:text-[16.5px]">
            Discover a collection of delicious, balanced recipes that make
            healthy eating something to look forward to.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:mt-16 lg:grid-cols-4">
          {FEATURED_RECIPES.map((recipe, index) => {
            const isFree = recipe.access === "free";
            return (
              <Reveal key={recipe.id} delay={index * 80} className="flex">
                <article className="group flex flex-1 flex-col overflow-hidden rounded-lg border border-sand/55 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-olive/50">
                  <div className="relative aspect-[4/3.6] w-full overflow-hidden bg-light-sand">
                    <Image
                      src={recipe.image}
                      alt={recipe.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    {isFree ? (
                      <span className="absolute left-3 top-3 inline-flex items-center rounded bg-olive px-2.5 py-1 text-[11px] font-medium tracking-[0.04em] text-cream">
                        Free Recipe
                      </span>
                    ) : (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded bg-cream/95 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-burgundy">
                        <Lock className="h-3 w-3" />
                        {recipe.priceNgn != null
                          ? formatNgn(recipe.priceNgn)
                          : "Paid"}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-olive">
                        {recipe.category}
                      </p>
                      <h3 className="mt-1.5 font-serif text-[21px] font-medium leading-snug text-ink sm:text-[23px]">
                        {recipe.name}
                      </h3>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-sand/40 pt-3 text-[12px] text-ink-secondary">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-olive" />
                        {recipe.prepTime}
                      </span>
                      {!isFree ? (
                        <CheckoutTriggerButton
                          selection={{
                            title: recipe.name,
                            subtitle: "Single Recipe Unlock · Permanent Access",
                            offerType: "single_recipe",
                            priceNgn: recipe.priceNgn ?? null,
                          }}
                          className="cursor-pointer font-semibold text-burgundy hover:underline"
                        >
                          Unlock
                        </CheckoutTriggerButton>
                      ) : (
                        <span className="font-medium text-olive">Preview</span>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={120}>
          <div className="mt-12 rounded-xl border border-olive/20 bg-light-sand/65 px-6 py-10 text-center sm:px-10 lg:mt-14 lg:py-12">
            <h3 className="font-serif text-[32px] font-medium leading-tight text-burgundy sm:text-[40px]">
              50+ recipes.{" "}
              <span className="italic font-normal">Endless inspiration.</span>
            </h3>
            <p className="mx-auto mt-3 max-w-[520px] text-[15.5px] leading-[1.65] text-ink/85">
              Purchase individual recipes or unlock the entire cookbook with a
              one-time payment.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <CheckoutTriggerButton
                selection={{
                  title: "Full Cookbook Access (50+ Recipes)",
                  subtitle: "One-time payment · Permanent access to all recipes",
                  offerType: "cookbook_full",
                  priceNgn: null,
                }}
                className="group inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-burgundy px-7 text-[15px] font-medium text-cream transition-colors hover:bg-burgundy-hover sm:w-auto"
              >
                Unlock the Full Cookbook
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </CheckoutTriggerButton>
              <a
                href="/sign-in"
                className="inline-flex h-11 items-center justify-center px-4 text-[14.5px] font-semibold text-olive underline-offset-4 hover:underline"
              >
                Explore Free Recipes
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
