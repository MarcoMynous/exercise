import Image from "next/image";
import Link from "next/link";

export function TodayTrainingBanner() {
  return (
    <section
      aria-labelledby="today-workout-title"
      className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl bg-pale-sage lg:grid-cols-12"
    >
      <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-6">
        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-burgundy">
            WEEK 03 &middot; DAY 02
          </span>
          <h2
            id="today-workout-title"
            className="font-serif text-[28px] font-medium leading-[34px] tracking-[-0.25px] text-deep-charcoal"
          >
            Lower Body Strength
          </h2>
          <p className="text-[14px] leading-[22px] text-deep-charcoal">
            35 minutes &middot; 6 exercises &middot; Dream Body Program
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/app/training/workouts/lower-body-strength/play"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-burgundy px-7 text-[14px] font-semibold text-pure-white transition-colors duration-150 hover:bg-burgundy-hover"
          >
            Start Workout
          </Link>
          <Link
            href="/app/training/workouts/lower-body-strength"
            className="px-2 py-1 text-[14px] font-semibold text-deep-charcoal transition-colors duration-150 hover:text-burgundy"
          >
            Preview exercises
          </Link>
        </div>
      </div>

      <div className="relative min-h-[240px] bg-soft-mist lg:col-span-6 lg:min-h-[260px]">
        <Image
          src="/images/landing/dream-body-training.jpg"
          alt="Creator performing lower body strength training in a bright studio"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 520px"
          className="object-cover object-top"
        />
      </div>
    </section>
  );
}
