"use client";

import { ArrowRight, Check } from "lucide-react";
import type { CheckoutSelection } from "@/lib/landing-data";

const BUNDLE_BENEFITS = [
  "Your selected training offer.",
  "Full cookbook access.",
  "50+ nourishing recipes.",
  "One connected member experience.",
] as const;

interface BundleSectionProps {
  onSelectOffer: (selection: CheckoutSelection) => void;
}

export function BundleSection({ onSelectOffer }: BundleSectionProps) {
  return (
    <section id="bundles" className="bg-burgundy py-16 text-cream lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-sand">
              THE COMPLETE EXPERIENCE
            </p>
            <h2 className="mt-4 font-serif text-[40px] font-medium leading-[1.08] text-cream sm:text-[48px] lg:text-[56px]">
              Train well. Eat well.{" "}
              <span className="italic font-normal">Live well.</span>
            </h2>
            <p className="mt-5 max-w-[500px] text-[15.5px] leading-[1.7] text-cream/85 sm:text-[16.5px]">
              Bring your training and nutrition together with a complete
              wellness bundle designed to support your journey.
            </p>

            <ul className="mt-8 space-y-3">
              {BUNDLE_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cream/15 text-cream">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </span>
                  <span className="text-[15px] text-cream/95">{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <button
                type="button"
                onClick={() =>
                  onSelectOffer({
                    title: "Training + Full Cookbook Bundle",
                    subtitle:
                      "Selected training offer + full 50+ recipe cookbook access",
                    offerType: "bundle",
                    priceNgn: null,
                  })
                }
                className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-cream px-8 text-[15px] font-semibold text-burgundy transition-colors hover:bg-light-sand sm:w-auto"
              >
                Explore Wellness Bundles
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Editorial Product Composition */}
          <div className="lg:col-span-6">
            <div className="aspect-[4/3.2] w-full overflow-hidden rounded-xl border border-cream/15 bg-burgundy-hover">
              <img
                src="/images/landing/wellness-bundle.png"
                alt="Editorial composition of cookbook, burgundy dumbbells, cream exercise mat, and nourishing meal"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
