import { Activity, Leaf, Sparkles } from "lucide-react";

const PILLARS = [
  {
    icon: Activity,
    title: "Move Intentionally",
    description:
      "Effective, structured training that helps you build strength and consistency.",
  },
  {
    icon: Leaf,
    title: "Nourish Yourself",
    description:
      "Delicious, balanced recipes that make healthy eating enjoyable.",
  },
  {
    icon: Sparkles,
    title: "Grow Confidently",
    description:
      "Build sustainable habits and become more confident in your journey.",
  },
] as const;

export function BrandPhilosophy() {
  return (
    <section className="bg-light-sand py-16 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Statement */}
          <div className="text-center lg:col-span-5 lg:text-left">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-burgundy">
              A DIFFERENT APPROACH TO FITNESS
            </p>
            <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-burgundy sm:text-[46px] lg:text-[52px]">
              More than a workout.
              <br />
              <span className="italic font-normal">A lifestyle that lasts.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[420px] text-[15px] leading-[1.7] text-ink/85 sm:text-[16px] lg:mx-0">
              Fitness should fit into your life, not take over it. Discover a
              balanced approach to movement, nutrition and building sustainable
              habits.
            </p>
          </div>

          {/* Right Open Editorial Pillars (Separated by Thin Warm-Sand Hairlines) */}
          <div className="grid grid-cols-1 divide-y divide-sand/70 lg:col-span-7 lg:grid-cols-3 lg:divide-x lg:divide-y-0 lg:pt-4">
            {PILLARS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="py-6 first:pt-0 last:pb-0 lg:px-7 lg:py-0 lg:first:pl-0 lg:last:pr-0"
              >
                <Icon
                  className="h-5 w-5 text-burgundy"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <h3 className="mt-5 font-serif text-[24px] font-medium leading-snug text-ink">
                  {title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.65] text-ink/80">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
