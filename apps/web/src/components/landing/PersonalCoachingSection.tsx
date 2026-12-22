import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { CheckoutTriggerButton } from "./CheckoutProvider";
import { Reveal } from "./Reveal";

const COACHING_BENEFITS = [
  "Individual training plans adapted to your goals.",
  "Weekly progress check-ins.",
  "Direct personal coach feedback.",
  "Dedicated workout & habit progress tracking.",
] as const;

export function PersonalCoachingSection() {
  return (
    <section
      id="personal-coaching"
      className="border-y border-neutral-border bg-soft-mist py-16 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-2xl bg-pale-sage">
              <Image
                src="/images/landing/hero-creator.jpg"
                alt="Personal fitness coach in a bright neutral studio"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-dark-forest">
              1-ON-1 GUIDANCE
            </p>
            <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-deep-charcoal sm:text-[46px] lg:text-[52px]">
              Your goals deserve a{" "}
              <span className="italic font-normal text-burgundy">
                personal approach.
              </span>
            </h2>
            <p className="mt-5 text-[15.5px] leading-[1.7] text-muted-sage sm:text-[16.5px]">
              Your body, lifestyle and goals are unique. Your training should be
              too. Receive personalized workouts, consistent guidance and
              accountability throughout your fitness journey.
            </p>

            <ul className="mt-8 space-y-3.5">
              {COACHING_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pale-sage text-dark-forest">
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
                  title: "Personal Coaching (1 Month)",
                  subtitle:
                    "Individualized workout plans + weekly progress check-ins",
                  offerType: "personal_coaching",
                  priceNgn: 75000,
                }}
                className="group inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-burgundy px-7 text-[15px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover sm:w-auto"
              >
                Explore Personal Coaching
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </CheckoutTriggerButton>
              <p className="mt-3 text-[13px] text-muted-sage">
                Starting from ₦75,000 / month · Direct coach support.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
