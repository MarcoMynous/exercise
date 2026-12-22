import Link from "next/link";
import { ArrowRight, Dumbbell } from "lucide-react";

export default function TrainingPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
          TRAINING
        </span>
        <h1 className="font-serif text-[34px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
          Your Workouts &amp; Programs
        </h1>
        <p className="text-[15.5px] text-muted-sage">
          Personal Coaching assignments and enrolled Dream Body cohorts appear
          here.
        </p>
      </div>

      <div className="rounded-2xl border border-neutral-border bg-pure-white p-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pale-sage text-dark-forest">
          <Dumbbell className="h-5 w-5" strokeWidth={1.7} />
        </div>
        <h2 className="mt-4 font-serif text-[26px] font-medium text-deep-charcoal">
          Training library ready for your active plan
        </h2>
        <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-muted-sage">
          Once Paystack checkout and Admin program publishing are wired, your
          week-by-week workouts, looping exercise demo videos, sets, reps, and
          rest timers will live right here.
        </p>
        <Link
          href="/app"
          className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-burgundy hover:text-burgundy-hover"
        >
          Back to Home
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
