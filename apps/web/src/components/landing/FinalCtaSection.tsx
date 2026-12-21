import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";

export function FinalCtaSection() {
  return (
    <section className="relative overflow-hidden border-t border-sand/45 bg-cream py-20 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 hidden h-72 w-72 -translate-y-1/2 rounded-full bg-light-sand/80 blur-3xl lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/2 hidden h-72 w-72 -translate-y-1/2 rounded-full bg-sand/25 blur-3xl lg:block"
      />

      <Reveal className="relative mx-auto max-w-[760px] px-5 text-center sm:px-6">
        <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-burgundy">
          YOUR NEXT CHAPTER STARTS HERE
        </p>
        <h2 className="mt-5 font-serif text-[44px] font-medium leading-[1.06] text-burgundy sm:text-[56px] lg:text-[68px]">
          Become the person
          <br />
          <span className="italic font-normal">you show up for.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-[480px] text-[16px] leading-[1.7] text-ink/85">
          Take the first step towards a stronger, healthier and more confident
          you.
        </p>

        <div className="mt-9 flex flex-col items-center gap-4">
          <a
            href="#journey"
            className="group inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-md bg-burgundy px-9 text-[15px] font-medium text-cream transition-colors hover:bg-burgundy-hover sm:w-auto"
          >
            Start Your Journey
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </a>
          <a
            href="/sign-in"
            className="text-[14px] font-medium text-ink-secondary transition-colors hover:text-burgundy"
          >
            Already a member?{" "}
            <span className="font-semibold text-burgundy underline underline-offset-4">
              Sign In
            </span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}
