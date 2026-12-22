import Image from "next/image";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import {
  FEATURED_PROGRAMS,
  formatNgn,
  type DreamBodyProgram,
  type EnrollmentState,
} from "@/lib/landing-data";
import { CheckoutTriggerButton } from "./CheckoutProvider";
import { Reveal } from "./Reveal";

const STATE_STYLES: Record<
  EnrollmentState,
  { label: (p: DreamBodyProgram) => string; className: string; canEnroll: boolean }
> = {
  open: {
    label: () => "Enrollment Open",
    className: "bg-pale-sage text-dark-forest",
    canEnroll: true,
  },
  limited: {
    label: (p) =>
      p.slotsRemaining != null && p.maxSlots != null
        ? `${p.slotsRemaining} of ${p.maxSlots} Slots Left`
        : "Limited Slots",
    className: "bg-burgundy-tint text-burgundy",
    canEnroll: true,
  },
  sold_out: {
    label: () => "Sold Out",
    className: "bg-danger-soft text-danger",
    canEnroll: false,
  },
  upcoming: {
    label: () => "Upcoming",
    className: "bg-soft-mist text-muted-sage",
    canEnroll: false,
  },
  closed: {
    label: () => "Closed",
    className: "bg-soft-mist text-muted-sage",
    canEnroll: false,
  },
};

export function DreamBodySection() {
  return (
    <section
      id="programs"
      className="bg-pale-sage py-16 text-deep-charcoal lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <Reveal className="mx-auto max-w-[640px] text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-burgundy">
            DREAM BODY PROGRAMS
          </p>
          <h2 className="mt-4 font-serif text-[40px] font-medium leading-[1.08] text-deep-charcoal sm:text-[48px] lg:text-[56px]">
            Commit to{" "}
            <span className="italic font-normal text-burgundy">yourself.</span>
          </h2>
          <p className="mt-4 text-[15.5px] leading-[1.7] text-muted-sage sm:text-[16.5px]">
            Follow a structured training journey designed to help you build
            strength, consistency and confidence, one week at a time.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {FEATURED_PROGRAMS.map((program, index) => {
            const stateInfo = STATE_STYLES[program.enrollmentState];
            return (
              <Reveal key={program.id} delay={index * 90} className="flex">
                <article className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-border bg-pure-white text-deep-charcoal transition-transform duration-300 hover:-translate-y-1">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-soft-mist">
                    <Image
                      src={program.image}
                      alt={program.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <span
                      className={`absolute left-4 top-4 inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] ${stateInfo.className}`}
                    >
                      {stateInfo.label(program)}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[12px] font-medium text-muted-sage">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-dark-forest" />
                          {program.duration}
                        </span>
                        <span>{program.level}</span>
                      </div>

                      <h3 className="mt-3 font-serif text-[28px] font-medium leading-tight text-deep-charcoal">
                        {program.name}
                      </h3>
                      <p className="mt-2.5 text-[14.5px] leading-[1.65] text-muted-sage">
                        {program.description}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-neutral-border pt-5">
                      <div className="flex items-center justify-between text-[13px] text-muted-sage">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-burgundy" />
                          {program.cohortStartDate}
                        </span>
                        <span className="font-semibold tabular-nums text-deep-charcoal">
                          {program.priceNgn != null
                            ? formatNgn(program.priceNgn)
                            : "Free / Per Cohort"}
                        </span>
                      </div>

                      <CheckoutTriggerButton
                        disabled={!stateInfo.canEnroll}
                        selection={{
                          title: `${program.name} (${program.duration})`,
                          subtitle: `Dream Body Cohort · ${program.level}`,
                          offerType: "dream_body_program",
                          priceNgn: program.priceNgn,
                        }}
                        className={`mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] text-[14px] font-semibold transition-colors ${
                          stateInfo.canEnroll
                            ? "cursor-pointer bg-burgundy text-pure-white hover:bg-burgundy-hover"
                            : "cursor-not-allowed bg-soft-mist text-muted-sage"
                        }`}
                      >
                        {stateInfo.canEnroll
                          ? "Enroll Now"
                          : stateInfo.label(program)}
                        {stateInfo.canEnroll && (
                          <ArrowRight className="h-4 w-4" />
                        )}
                      </CheckoutTriggerButton>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={140} className="mt-12 text-center">
          <a
            href="/sign-in"
            className="group inline-flex h-[52px] items-center justify-center gap-2 rounded-[10px] border border-soft-sage bg-pure-white px-8 text-[15px] font-semibold text-deep-charcoal transition-colors hover:border-burgundy hover:text-burgundy"
          >
            Start Free 2-Week Reset in Member App
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
