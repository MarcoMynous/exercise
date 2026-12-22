import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";

export function FinalCtaSection() {
  return (
    <section className="bg-burgundy py-20 text-pure-white lg:py-28">
      <Reveal className="mx-auto max-w-[760px] px-5 text-center sm:px-6">
        <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-pale-sage">
          YOUR NEXT CHAPTER
        </p>
        <h2 className="mt-5 font-serif text-[44px] font-medium leading-[1.06] text-pure-white sm:text-[56px] lg:text-[66px]">
          A stronger you{" "}
          <span className="italic font-normal text-pale-sage">starts here.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-[480px] text-[16px] leading-[1.7] text-pure-white/85">
          Take the first step towards a healthier, more confident you.
        </p>

        <div className="mt-9 flex flex-col items-center gap-4">
          <a
            href="#journey"
            className="group inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-[10px] bg-pure-white px-9 text-[15px] font-semibold text-burgundy transition-colors hover:bg-pale-sage sm:w-auto"
          >
            Start Your Journey
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </a>
          <a
            href="/sign-in"
            className="text-[14px] font-medium text-pure-white/85 transition-colors hover:text-pure-white"
          >
            Already a member?{" "}
            <span className="font-semibold text-pure-white underline underline-offset-4">
              Sign in
            </span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}
