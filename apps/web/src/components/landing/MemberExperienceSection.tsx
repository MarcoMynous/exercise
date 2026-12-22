import Image from "next/image";
import { ArrowRight, Check, Play, Timer } from "lucide-react";
import { Reveal } from "./Reveal";

const MEMBER_BENEFITS = [
  "Follow structured workouts with walkthrough videos & stylized guides.",
  "Access your unlocked recipes and distraction-free Cooking Mode.",
  "Submit weekly check-ins for personal coaching feedback.",
  "Track your workouts and personal progress over time.",
] as const;

export function MemberExperienceSection() {
  return (
    <section className="overflow-hidden border-y border-neutral-border bg-pale-sage py-16 text-deep-charcoal lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
          <Reveal className="order-1 lg:order-2 lg:col-span-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-burgundy">
              DESIGNED AROUND YOU
            </p>
            <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-deep-charcoal sm:text-[46px] lg:text-[52px]">
              Wellness that{" "}
              <span className="italic font-normal text-burgundy">
                fits your life.
              </span>
            </h2>
            <p className="mt-5 text-[15.5px] leading-[1.7] text-muted-sage sm:text-[16.5px]">
              Your workouts, recipes and personal progress. All in one
              beautifully simple experience.
            </p>

            <ul className="mt-8 space-y-3.5">
              {MEMBER_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pure-white text-dark-forest">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.3} />
                  </span>
                  <span className="text-[14.5px] leading-relaxed text-deep-charcoal">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <a
                href="/sign-in"
                className="group inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-burgundy px-7 text-[15px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover sm:w-auto"
              >
                Discover the Experience
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>
            </div>
          </Reveal>

          {/* Actual White / Pale Sage / Burgundy Member App Device Previews */}
          <div className="order-2 lg:order-1 lg:col-span-7">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:items-center sm:gap-4">
              {/* Device 1 — Member Home */}
              <Reveal delay={0}>
                <div className="rounded-[22px] border border-neutral-border bg-pure-white p-4 text-deep-charcoal shadow-sm transition-transform duration-300 hover:-translate-y-1 sm:translate-y-4">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-sage">
                    <span>Member Home</span>
                    <span className="text-burgundy">W3 · D2</span>
                  </div>
                  <p className="mt-3 font-serif text-[20px] font-medium leading-tight text-deep-charcoal">
                    Good morning.
                  </p>
                  <div className="mt-3 rounded-xl bg-pale-sage p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-dark-forest">
                      Today&apos;s Training
                    </p>
                    <p className="mt-1 font-serif text-[17px] font-medium text-deep-charcoal">
                      Lower Body Sculpt
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-sage">
                      35 min · 4 exercises
                    </p>
                    <div className="mt-3 flex h-8 items-center justify-center rounded-lg bg-burgundy text-[11px] font-semibold text-pure-white">
                      Start Workout
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-5 border-t border-neutral-border pt-2.5 text-center text-[9px] font-medium text-muted-sage">
                    <span className="font-semibold text-burgundy">Home</span>
                    <span>Train</span>
                    <span>Cook</span>
                    <span>Prog</span>
                    <span>Me</span>
                  </div>
                </div>
              </Reveal>

              {/* Device 2 — Training Player */}
              <Reveal delay={100}>
                <div className="rounded-[22px] border-2 border-soft-sage bg-pure-white p-4 text-deep-charcoal shadow-md transition-transform duration-300 hover:-translate-y-1 sm:-translate-y-2">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-burgundy">
                    <span>Training</span>
                    <span>2 / 4</span>
                  </div>
                  <div className="relative mt-2.5 aspect-[4/3.2] overflow-hidden rounded-xl bg-pale-sage">
                    <Image
                      src="/images/training/figure-lower.jpg"
                      alt="Stylized workout guide preview"
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-deep-charcoal/10">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-pure-white/95 text-burgundy shadow-xs">
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </span>
                    </span>
                  </div>
                  <p className="mt-3 font-serif text-[18px] font-medium leading-tight text-deep-charcoal">
                    Tempo Goblet Squat
                  </p>
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-soft-mist px-2.5 py-1.5 text-[11px] font-semibold tabular-nums text-deep-charcoal">
                    <span>4 × 12 reps</span>
                    <span className="inline-flex items-center gap-1 text-burgundy">
                      <Timer className="h-3 w-3" /> 60s
                    </span>
                  </div>
                  <div className="mt-3 flex h-8 items-center justify-center rounded-lg bg-burgundy text-[11px] font-semibold text-pure-white">
                    Complete Set
                  </div>
                </div>
              </Reveal>

              {/* Device 3 — Progress & Check-In */}
              <Reveal delay={180}>
                <div className="rounded-[22px] border border-neutral-border bg-pure-white p-4 text-deep-charcoal shadow-sm transition-transform duration-300 hover:-translate-y-1 sm:translate-y-4">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-sage">
                    <span>Progress</span>
                    <span className="text-dark-forest">Consistent</span>
                  </div>
                  <p className="mt-3 font-serif text-[20px] font-medium leading-tight text-deep-charcoal">
                    Weekly Rhythm
                  </p>
                  <div className="mt-3 grid grid-cols-7 gap-1">
                    {["M", "T", "W", "T", "F", "S", "S"].map((day, idx) => (
                      <div key={`${day}-${idx}`} className="text-center">
                        <div
                          className={`mx-auto h-6 w-full rounded-sm ${
                            idx < 3
                              ? "bg-soft-sage"
                              : idx === 3
                                ? "bg-burgundy"
                                : "bg-soft-mist"
                          }`}
                        />
                        <span className="mt-1 block text-[9px] text-muted-sage">
                          {day}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3.5 rounded-xl bg-pale-sage p-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-dark-forest">
                      Weekly Check-In
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-muted-sage">
                      Log your week in 2 minutes for direct coach feedback.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
