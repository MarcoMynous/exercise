import Image from "next/image";
import { ArrowRight, Clock, Lock } from "lucide-react";
import { FEATURED_RECIPES, formatNgn } from "@/lib/landing-data";
import { CheckoutTriggerButton } from "./CheckoutProvider";
import { Reveal } from "./Reveal";

export function CookbookSection() {
  return (
    <section id="cookbook" className="bg-pure-white py-16 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <Reveal className="mx-auto max-w-[620px] text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-dark-forest">
            THE COOKBOOK
          </p>
          <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-deep-charcoal sm:text-[46px] lg:text-[54px]">
            Good food.{" "}
            <span className="italic font-normal text-burgundy">
              Better habits.
            </span>
          </h2>
          <p className="mt-4 text-[15.5px] leading-[1.65] text-muted-sage sm:text-[16.5px]">
            Nourishing recipes you&apos;ll genuinely look forward to.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:mt-16 lg:grid-cols-4">
          {FEATURED_RECIPES.map((recipe, index) => {
            const isFree = recipe.access === "free";
            return (
              <Reveal key={recipe.id} delay={index * 70} className="flex">
                <article className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-border bg-pure-white transition-all duration-300 hover:-translate-y-1 hover:border-soft-sage">
                  <div className="relative aspect-[4/3.6] w-full overflow-hidden bg-soft-mist">
                    <Image
                      src={recipe.image}
                      alt={recipe.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    {isFree ? (
                      <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-pale-sage px-2.5 py-1 text-[11px] font-semibold text-dark-forest">
                        Free Recipe
                      </span>
                    ) : (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-pure-white/95 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-burgundy">
                        <Lock className="h-3 w-3" />
                        {recipe.priceNgn != null
                          ? formatNgn(recipe.priceNgn)
                          : "Paid"}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-dark-forest">
                        {recipe.category}
                      </p>
                      <h3 className="mt-1.5 font-serif text-[21px] font-medium leading-snug text-deep-charcoal sm:text-[23px]">
                        {recipe.name}
                      </h3>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-neutral-border pt-3 text-[12px] text-muted-sage">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-dark-forest" />
                        {recipe.prepTime}
                      </span>
                      {!isFree ? (
                        <CheckoutTriggerButton
                          selection={{
                            title: recipe.name,
                            subtitle: "Single Recipe Unlock · Permanent Access",
                            offerType: "single_recipe",
                            priceNgn: recipe.priceNgn ?? 3000,
                          }}
                          className="cursor-pointer font-semibold text-burgundy hover:underline"
                        >
                          Unlock
                        </CheckoutTriggerButton>
                      ) : (
                        <span className="font-semibold text-dark-forest">
                          Preview
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={110}>
          <div className="mt-12 rounded-2xl bg-soft-mist px-6 py-10 text-center sm:px-10 lg:mt-14 lg:py-12">
            <h3 className="font-serif text-[32px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
              50+ recipes.{" "}
              <span className="italic font-normal text-burgundy">
                Endless inspiration.
              </span>
            </h3>
            <p className="mx-auto mt-3 max-w-[520px] text-[15.5px] leading-[1.65] text-muted-sage">
              Purchase individual recipes or unlock the entire cookbook with a
              one-time payment — never a subscription.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <CheckoutTriggerButton
                selection={{
                  title: "Full Cookbook Access (50+ Recipes)",
                  subtitle: "One-time payment · Permanent access to all recipes",
                  offerType: "cookbook_full",
                  priceNgn: 15000,
                }}
                className="group inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-burgundy px-7 text-[15px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover sm:w-auto"
              >
                Explore the Cookbook
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </CheckoutTriggerButton>
              <a
                href="/sign-in"
                className="inline-flex h-11 items-center justify-center px-4 text-[14.5px] font-semibold text-dark-forest underline-offset-4 hover:underline"
              >
                Try Free Recipes →
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
