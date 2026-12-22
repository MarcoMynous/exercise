import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Dumbbell,
  TrendingUp,
} from "lucide-react";

const HERO_BENEFITS = [
  { icon: Dumbbell, label: "Expert-led training" },
  { icon: BookOpen, label: "50+ nourishing recipes" },
  { icon: CalendarCheck, label: "Personal accountability" },
  { icon: TrendingUp, label: "Progress tracking" },
] as const;

export function HeroSection({
  heroHeadline,
  heroSubcopy,
}: {
  heroHeadline?: string;
  heroSubcopy?: string;
}) {
  const customHeadline =
    heroHeadline &&
    heroHeadline !== "Build the body. Build the confidence." &&
    heroHeadline !== "Become your strongest self."
      ? heroHeadline
      : null;

  return (
    <section id="home" className="relative overflow-hidden bg-pure-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:min-h-[680px] lg:grid-cols-12">
        {/* Right Column (Mobile First: Prominent Portrait Near Top, Priority LCP) */}
        <div className="relative order-1 aspect-[4/4.3] w-full overflow-hidden bg-pale-sage lg:order-2 lg:col-span-6 lg:aspect-auto lg:min-h-[680px]">
          <Image
            src="/images/landing/hero-creator.jpg"
            alt="Fitness creator in burgundy activewear inside a bright neutral studio"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="animate-editorial-scale object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-pure-white via-pure-white/40 to-transparent lg:block"
          />
        </div>

        {/* Left Column — Editorial Copy */}
        <div className="order-2 flex flex-col justify-center px-5 py-12 sm:px-6 lg:order-1 lg:col-span-6 lg:py-20 lg:pl-16 lg:pr-12 xl:pl-20">
          <p className="animate-editorial-up text-[12px] font-semibold uppercase tracking-[0.22em] text-dark-forest">
            MOVEMENT · NUTRITION · CONFIDENCE
          </p>

          <h1 className="animate-editorial-up mt-5 font-serif text-[46px] font-medium leading-[1.04] tracking-[-0.015em] text-deep-charcoal sm:text-[58px] lg:text-[74px] xl:text-[82px]">
            {customHeadline ? (
              customHeadline
            ) : (
              <>
                Become your
                <br />
                <span className="italic font-normal text-burgundy">
                  strongest self.
                </span>
              </>
            )}
          </h1>

          <p className="animate-editorial-up-delay-1 mt-6 max-w-[490px] text-[16px] leading-[1.65] text-muted-sage sm:text-[17px]">
            {heroSubcopy ||
              "Personalized training, nourishing recipes and a healthier lifestyle built around you."}
          </p>

          {/* Primary & Secondary Actions */}
          <div className="animate-editorial-up-delay-1 mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <a
              href="#journey"
              className="group inline-flex h-[52px] items-center justify-center gap-2 rounded-[10px] bg-burgundy px-7 text-[15px] font-semibold text-pure-white transition-all duration-200 hover:bg-burgundy-hover"
            >
              Start Your Journey
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
            <a
              href="#programs"
              className="inline-flex h-[52px] items-center justify-center gap-1.5 rounded-[10px] border border-neutral-border bg-pure-white px-7 text-[15px] font-semibold text-deep-charcoal transition-colors duration-200 hover:border-burgundy/40 hover:bg-soft-mist hover:text-burgundy"
            >
              Explore Our Programs
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          {/* 4 Compact Brand Benefits */}
          <div className="animate-editorial-up-delay-2 mt-11 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-neutral-border pt-7 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {HERO_BENEFITS.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5">
                <Icon
                  className="h-4 w-4 shrink-0 text-dark-forest"
                  strokeWidth={1.7}
                />
                <span className="text-[13px] font-medium leading-snug text-deep-charcoal/85">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
