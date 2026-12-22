import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";

const OFFERINGS = [
  {
    category: "PERSONALIZED",
    title: "Personal Coaching",
    description:
      "Individual guidance, tailored workout plans, and weekly check-ins built around your personal goals.",
    ctaLabel: "Explore coaching",
    href: "#personal-coaching",
    image: "/images/landing/hero-creator.jpg",
    imageAlt: "Fitness coach guiding personalized training",
  },
  {
    category: "STRUCTURED",
    title: "Dream Body Program",
    description:
      "Structured, time-bound programs with progressive workouts and meaningful week-by-week results.",
    ctaLabel: "View programs",
    href: "#programs",
    image: "/images/landing/dream-body-training.jpg",
    imageAlt: "Creator performing a structured strength training exercise",
  },
  {
    category: "NOURISHING",
    title: "The Cookbook",
    description:
      "Delicious, high-protein recipes for everyday living. Unlock individual dishes or the full 50+ collection.",
    ctaLabel: "Explore recipes",
    href: "#cookbook",
    image: "/images/landing/cookbook-meal.jpg",
    imageAlt: "Balanced nutritious meal styled on a ceramic plate",
  },
] as const;

export function JourneySection() {
  return (
    <section id="journey" className="bg-pure-white py-16 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <Reveal className="mx-auto max-w-[620px] text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-dark-forest">
            FIND YOUR PATH
          </p>
          <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-deep-charcoal sm:text-[46px] lg:text-[54px]">
            Your journey.{" "}
            <span className="italic font-normal text-burgundy">Your way.</span>
          </h2>
          <p className="mt-4 text-[15.5px] leading-[1.65] text-muted-sage sm:text-[16.5px]">
            Choose the experience that fits your lifestyle.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 lg:mt-16">
          {OFFERINGS.map((item, index) => (
            <Reveal key={item.title} delay={index * 90} className="flex">
              <article className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-border bg-pure-white transition-all duration-300 hover:-translate-y-1 hover:border-soft-sage">
                <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-soft-mist">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 lg:p-7">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-dark-forest">
                      {item.category}
                    </p>
                    <h3 className="mt-2 font-serif text-[28px] font-medium leading-tight text-deep-charcoal">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.65] text-muted-sage">
                      {item.description}
                    </p>
                  </div>

                  <a
                    href={item.href}
                    className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold text-burgundy transition-all duration-200 group-hover:gap-3"
                  >
                    {item.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
