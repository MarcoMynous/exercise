import { CreditCard, Mail, ShoppingBag, Smartphone } from "lucide-react";
import { Reveal } from "./Reveal";

const STEPS = [
  {
    number: "01",
    title: "Choose Your Experience",
    description:
      "Select personal coaching, a Dream Body Program, cookbook access or a wellness bundle.",
    icon: ShoppingBag,
  },
  {
    number: "02",
    title: "Pay Securely",
    description: "Complete your payment securely through Paystack in NGN.",
    icon: CreditCard,
  },
  {
    number: "03",
    title: "Receive Your Sign-In Link",
    description:
      "Get a secure email magic link to access your account — no password to remember.",
    icon: Mail,
  },
  {
    number: "04",
    title: "Begin Your Journey",
    description:
      "Complete your quick onboarding and open your personalized workouts, recipes and progress tools.",
    icon: Smartphone,
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-y border-neutral-border bg-soft-mist py-16 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <Reveal className="mx-auto max-w-[600px] text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-dark-forest">
            HOW IT WORKS
          </p>
          <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-deep-charcoal sm:text-[46px] lg:text-[52px]">
            Your journey begins in{" "}
            <span className="italic font-normal text-burgundy">
              four simple steps.
            </span>
          </h2>
        </Reveal>

        <div className="relative mt-14 lg:mt-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12%] right-[12%] top-6 hidden h-px bg-soft-sage/60 lg:block"
          />

          <div className="grid grid-cols-1 gap-9 lg:grid-cols-4 lg:gap-8">
            {STEPS.map(({ number, title, description, icon: Icon }, index) => (
              <Reveal
                key={number}
                delay={index * 80}
                className="relative flex items-start gap-5 lg:flex-col lg:items-center lg:text-center"
              >
                <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-pure-white text-burgundy transition-colors duration-200 hover:border-burgundy">
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-dark-forest">
                    Step {number}
                  </p>
                  <h3 className="mt-1.5 font-serif text-[23px] font-medium leading-snug text-deep-charcoal">
                    {title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-[1.65] text-muted-sage">
                    {description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
