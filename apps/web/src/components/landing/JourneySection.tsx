import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";

const OFFERINGS = [
  {
    category: "PERSONALIZED",
    title: "Personal Coaching",
    description:
      "Individual training plans, weekly check-ins and dedicated guidance built around your personal goals.",
    ctaLabel: "Explore Coaching",
    href: "#personal-coaching",
    image: "/images/landing/hero-creator.jpg",
    imageAlt: "Fitness coach guiding a client through personalized training",
  },
  {
    category: "STRUCTURED",
    title: "Dream Body Program",
    description:
      "Structured, time-bound training programs with a clear beginning, progressive workouts and limited cohort enrollment.",
    ctaLabel: "View Programs",
    href: "#programs",
    image: "/images/landing/dream-body-training.jpg",
    imageAlt: "Creator performing a structured strength training exercise",
  },
  {
    category: "NOURISHING",
    title: "The Cookbook",
    description:
      "Discover 50+ delicious recipes designed for everyday life. Unlock the full collection or purchase individual recipes.",
    ctaLabel: "Explore Recipes",
    href: "#cookbook",
    image: "/images/landing/cookbook-meal.jpg",
    imageAlt: "Balanced nutritious meal styled on a ceramic plate",
  },
] as const;

export function JourneySection() {
  return (
    <section id="journey" className="bg-cream py-16 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <Reveal className="mx-auto max-w-[620px] text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-burgundy">
            FIND WHAT WORKS FOR YOU
          </p>
          <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-burgundy sm:text-[46px] lg:text-[54px]">
            Your journey. <span className="italic font-normal">Your way.</span>
          </h2>
          <p className="mt-4 text-[15.5px] leading-[1.65] text-ink/80 sm:text-[16.5px]">
            Choose the experience that fits your goals, lifestyle and personal
            fitness journey.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 lg:mt-16">
          {OFFERINGS.map((item, index) => (
            <Reveal key={item.title} delay={index * 100} className="flex">
              <article className="group flex flex-1 flex-col overflow-hidden rounded-lg border border-sand/60 bg-cream transition-all duration-300 hover:-translate-y-1 hover:border-burgundy/40">
                <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-light-sand">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 lg:p-7">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sand">
                      {item.category}
                    </p>
                    <h3 className="mt-2 font-serif text-[28px] font-medium leading-tight text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.65] text-ink/80">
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
