"use client";

import { ArrowRight, Check } from "lucide-react";
import type { CheckoutSelection } from "@/lib/landing-data";

const COACHING_BENEFITS = [
  "Personalized workout plans.",
  "Weekly progress check-ins.",
  "Coach feedback and accountability.",
  "Dedicated progress tracking.",
] as const;

interface PersonalCoachingSectionProps {
  onSelectOffer: (selection: CheckoutSelection) => void;
}

export function PersonalCoachingSection({
  onSelectOffer,
}: PersonalCoachingSectionProps) {
  return (
    <section
      id="personal-coaching"
      className="border-t border-sand/40 bg-cream py-16 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left 50% Portrait */}
          <div className="lg:col-span-6">
            <div className="aspect-[4/4.8] w-full overflow-hidden rounded-xl bg-light-sand">
              <img
                src="/images/landing/hero-creator.png"
                alt="Personal fitness coach in a sunlit cream studio"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Right 50% Editorial Content */}
          <div className="lg:col-span-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-burgundy">
              THE PERSONAL EXPERIENCE
            </p>
            <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-burgundy sm:text-[46px] lg:text-[52px]">
              Your goals deserve a{" "}
              <span className="italic font-normal">personal approach.</span>
            </h2>
            <p className="mt-5 text-[15.5px] leading-[1.7] text-ink/85 sm:text-[16.5px]">
              Your body, lifestyle and goals are unique. Your training should be
              too. Receive personalized workouts, consistent guidance and
              accountability throughout your fitness journey.
            </p>

            <ul className="mt-8 space-y-3.5">
              {COACHING_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-burgundy/10 text-burgundy">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </span>
                  <span className="text-[15px] font-medium text-ink">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <button
                type="button"
                onClick={() =>
                  onSelectOffer({
                    title: "Personal Coaching",
                    subtitle:
                      "Individualized workout plans + weekly progress check-ins",
                    offerType: "personal_coaching",
                    priceNgn: null,
                  })
                }
                className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-burgundy px-7 text-[15px] font-medium text-cream transition-colors hover:bg-burgundy-hover sm:w-auto"
              >
                Explore Coaching Plans
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="mt-3 text-[13px] tracking-[0.02em] text-ink-muted">
                Training designed around you.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
