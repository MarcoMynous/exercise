import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { CheckoutTriggerButton } from "./CheckoutProvider";
import { Reveal } from "./Reveal";

const BUNDLE_BENEFITS = [
  "Your selected training offer.",
  "Full cookbook access (one-time).",
  "50+ nourishing recipes.",
  "One connected member experience.",
] as const;

export function BundleSection() {
  return (
    <section
      id="bundles"
      className="border-y border-neutral-border bg-pale-sage py-16 text-deep-charcoal lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-dark-forest">
              THE COMPLETE EXPERIENCE
            </p>
            <h2 className="mt-4 font-serif text-[40px] font-medium leading-[1.08] text-deep-charcoal sm:text-[48px] lg:text-[56px]">
              Train well. Eat well.{" "}
              <span className="italic font-normal text-burgundy">
                Live well.
              </span>
            </h2>
            <p className="mt-5 max-w-[500px] text-[15.5px] leading-[1.7] text-muted-sage sm:text-[16.5px]">
              Bring your training and nutrition together with a complete
              wellness bundle designed to support your journey.
            </p>

            <ul className="mt-8 space-y-3">
              {BUNDLE_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pure-white text-dark-forest">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.3} />
                  </span>
                  <span className="text-[15px] font-medium text-deep-charcoal">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <CheckoutTriggerButton
                selection={{
                  title: "Training + Full Cookbook Bundle",
                  subtitle:
                    "Selected training offer + full 50+ recipe cookbook access",
                  offerType: "bundle",
                  priceNgn: 55000,
                }}
                className="group inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-burgundy px-8 text-[15px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover sm:w-auto"
              >
                Get the Bundle
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </CheckoutTriggerButton>
            </div>
          </Reveal>

          <Reveal delay={110} className="lg:col-span-6">
            <div className="relative aspect-[4/3.2] w-full overflow-hidden rounded-2xl border border-neutral-border bg-pure-white">
              <Image
                src="/images/landing/wellness-bundle.jpg"
                alt="Editorial composition of cookbook, dumbbells, exercise mat, and nourishing meal"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
