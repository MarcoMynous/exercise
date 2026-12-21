import Image from "next/image";
import { ArrowRight, Check, Play, Timer } from "lucide-react";
import { Reveal } from "./Reveal";

const MEMBER_BENEFITS = [
  "Follow structured workouts with exercise demonstration videos.",
  "Access your unlocked recipes anytime.",
  "Submit weekly check-ins for personal coaching.",
  "Track your workouts and progress over time.",
] as const;

export function MemberExperienceSection() {
  return (
    <section className="overflow-hidden bg-olive py-16 text-cream lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
          <Reveal className="order-1 lg:order-2 lg:col-span-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-sand">
              INSIDE THE MEMBER EXPERIENCE
            </p>
            <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-cream sm:text-[46px] lg:text-[52px]">
              Your wellness journey,{" "}
              <span className="italic font-normal">all in one place.</span>
            </h2>
            <p className="mt-5 text-[15.5px] leading-[1.7] text-cream/85 sm:text-[16.5px]">
              Access your workouts, recipes and progress from anywhere.
              Everything you need to stay consistent is right at your
              fingertips.
            </p>

            <ul className="mt-8 space-y-3.5">
              {MEMBER_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cream/15 text-cream">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </span>
                  <span className="text-[14.5px] leading-relaxed text-cream/95">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <a
                href="#journey"
                className="group inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-md bg-cream px-7 text-[15px] font-semibold text-burgundy transition-colors hover:bg-light-sand sm:w-auto"
              >
                Start Your Journey
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>
            </div>
          </Reveal>

          <div className="order-2 lg:order-1 lg:col-span-7">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:items-center sm:gap-4">
              {/* Device 1 — Member Home */}
              <Reveal delay={0}>
                <div className="rounded-[22px] border border-cream/20 bg-cream p-4 text-ink shadow-xl transition-transform duration-300 hover:-translate-y-1 sm:translate-y-4">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    <span>Member Home</span>
                    <span className="text-burgundy">W3 · D2</span>
                  </div>
                  <p className="mt-3 font-serif text-[20px] font-medium leading-tight text-burgundy">
                    Good morning
                  </p>
                  <div className="mt-3 rounded-lg border border-sand/60 bg-white p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-sand">
                      Active Program
                    </p>
                    <p className="mt-1 font-serif text-[17px] font-medium text-ink">
                      Lower Body Sculpt
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-secondary">
                      35 min · 6 exercises
                    </p>
                    <div className="mt-3 flex h-8 items-center justify-center rounded bg-burgundy text-[11px] font-medium text-cream">
                      Continue Training
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-5 border-t border-sand/50 pt-2.5 text-center text-[9px] font-medium text-ink-muted">
                    <span className="font-semibold text-burgundy">Home</span>
                    <span>Train</span>
                    <span>Cook</span>
                    <span>Prog</span>
                    <span>Me</span>
                  </div>
                </div>
              </Reveal>

              {/* Device 2 — Training Exercise Player */}
              <Reveal delay={100}>
                <div className="rounded-[22px] border-2 border-sand/70 bg-cream p-4 text-ink shadow-2xl transition-transform duration-300 hover:-translate-y-1 sm:-translate-y-2">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-burgundy">
                    <span>Training</span>
                    <span>2 / 6</span>
                  </div>
                  <div className="relative mt-2.5 aspect-[4/3.2] overflow-hidden rounded-lg bg-light-sand">
                    <Image
                      src="/images/landing/dream-body-training.jpg"
                      alt="Exercise demo preview"
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-ink/15">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-burgundy">
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </span>
                    </span>
                  </div>
                  <p className="mt-3 font-serif text-[18px] font-medium leading-tight text-ink">
                    Dumbbell Goblet Squat
                  </p>
                  <div className="mt-2 flex items-center justify-between rounded bg-light-sand/80 px-2.5 py-1.5 text-[11px] font-semibold tabular-nums text-ink">
                    <span>3 × 12 reps</span>
                    <span className="inline-flex items-center gap-1 text-burgundy">
                      <Timer className="h-3 w-3" /> 60s
                    </span>
                  </div>
                  <div className="mt-3 flex h-8 items-center justify-center rounded bg-burgundy text-[11px] font-medium text-cream">
                    Mark Exercise Complete
                  </div>
                </div>
              </Reveal>

              {/* Device 3 — Progress & Weekly Check-In */}
              <Reveal delay={200}>
                <div className="rounded-[22px] border border-cream/20 bg-cream p-4 text-ink shadow-xl transition-transform duration-300 hover:-translate-y-1 sm:translate-y-4">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    <span>Progress</span>
                    <span className="text-olive">Consistent</span>
                  </div>
                  <p className="mt-3 font-serif text-[20px] font-medium leading-tight text-burgundy">
                    Weekly Rhythm
                  </p>
                  <div className="mt-3 grid grid-cols-7 gap-1">
                    {["M", "T", "W", "T", "F", "S", "S"].map((day, idx) => (
                      <div key={`${day}-${idx}`} className="text-center">
                        <div
                          className={`mx-auto h-6 w-full rounded-sm ${
                            idx < 4 ? "bg-burgundy" : "bg-light-sand"
                          }`}
                        />
                        <span className="mt-1 block text-[9px] text-ink-muted">
                          {day}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3.5 rounded-lg border border-sand/60 bg-light-sand/60 p-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-burgundy">
                      Coaching Check-In
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-ink-secondary">
                      Log your metrics &amp; notes for weekly coach review.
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
