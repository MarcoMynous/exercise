import Link from "next/link";
import { ArrowRight, Dumbbell } from "lucide-react";

export default function TrainingPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-burgundy">
          TRAINING
        </p>
        <h2 className="mt-1 font-serif text-[36px] font-medium leading-tight text-ink">
          Your Workouts &amp;{" "}
          <span className="italic font-normal text-burgundy">Programs</span>
        </h2>
        <p className="mt-2 text-[15px] text-ink-secondary">
          Personal Coaching assignments and enrolled Dream Body cohorts appear
          here.
        </p>
      </div>

      <div className="rounded-xl border border-sand/60 bg-white p-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-light-sand text-burgundy">
          <Dumbbell className="h-5 w-5" strokeWidth={1.7} />
        </div>
        <h3 className="mt-4 font-serif text-[26px] font-medium text-ink">
          Training library ready for your active plan
        </h3>
        <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-ink-secondary">
          Once Paystack checkout and Admin program publishing are wired, your
          week-by-week workouts, looping exercise demo videos, sets, reps, and
          rest timers will live right here.
        </p>
        <Link
          href="/app"
          className="mt-5 inline-flex items-center gap-2 text-[14px] font-semibold text-burgundy hover:underline"
        >
          Back to Dashboard
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
