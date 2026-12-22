import { Activity, Leaf, Sparkles } from "lucide-react";
import { Reveal } from "./Reveal";

const PILLARS = [
  {
    icon: Activity,
    title: "Move intentionally",
    description:
      "Effective, structured training that helps you build lasting strength and consistency.",
  },
  {
    icon: Leaf,
    title: "Nourish yourself",
    description:
      "Delicious, balanced recipes that make healthy eating feel effortless every day.",
  },
  {
    icon: Sparkles,
    title: "Grow confidently",
    description:
      "Build sustainable habits and celebrate steady progress at your own pace.",
  },
] as const;

export function BrandPhilosophy() {
  return (
    <section className="border-y border-neutral-border bg-pale-sage py-14 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 divide-y divide-soft-sage/50 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {PILLARS.map(({ icon: Icon, title, description }, index) => (
            <Reveal
              key={title}
              delay={index * 80}
              className="flex items-start gap-4 py-6 first:pt-0 last:pb-0 lg:px-8 lg:py-0 lg:first:pl-0 lg:last:pr-0"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pure-white text-dark-forest">
                <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-serif text-[24px] font-medium leading-snug text-deep-charcoal">
                  {title}
                </h2>
                <p className="mt-1.5 text-[14.5px] leading-[1.65] text-muted-sage">
                  {description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
