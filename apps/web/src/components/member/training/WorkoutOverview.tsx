import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Dumbbell, Play, Timer } from "lucide-react";
import type { WorkoutItem } from "@/lib/member-data";

export function WorkoutOverview({
  workout,
  videoUrl,
}: {
  workout: WorkoutItem;
  videoUrl?: string;
}) {
  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/app/training"
        className="inline-flex w-fit items-center gap-1.5 text-[13.5px] font-semibold text-muted-sage transition-colors hover:text-burgundy"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Training
      </Link>

      {/* Hero Photo + Workout Info */}
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-soft-mist lg:col-span-6">
          <Image
            src={workout.image}
            alt={workout.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 520px"
            className="object-cover object-top"
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-6">
          <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-burgundy">
            WEEK 0{workout.weekNumber} &middot; DAY 0{workout.dayNumber}
          </span>
          <h1 className="font-serif text-[36px] font-medium leading-tight text-deep-charcoal sm:text-[42px]">
            {workout.title}
          </h1>
          <p className="text-[15px] leading-relaxed text-muted-sage">
            {workout.description}
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-pale-sage px-3 py-1.5 text-[13px] font-medium tabular-nums text-dark-forest">
              <Timer className="h-3.5 w-3.5" />
              {workout.durationMinutes} min
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-soft-mist px-3 py-1.5 text-[13px] font-medium text-deep-charcoal">
              <Dumbbell className="h-3.5 w-3.5 text-burgundy" />
              {workout.difficulty}
            </span>
            <span className="rounded-lg bg-soft-mist px-3 py-1.5 text-[13px] font-medium text-muted-sage">
              {workout.equipment}
            </span>
          </div>

          <div className="pt-3">
            <Link
              href={`/app/training/workouts/${workout.id}/play`}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-burgundy px-8 text-[14.5px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover sm:w-auto"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Workout
            </Link>
          </div>
        </div>
      </div>

      {/* Walkthrough Video (Admin-managed default video) */}
      {videoUrl && (
        <section className="flex flex-col gap-3">
          <h2 className="font-serif text-[24px] font-medium text-deep-charcoal">
            Session walkthrough video
          </h2>
          <div className="overflow-hidden rounded-2xl border border-neutral-border bg-deep-charcoal">
            <video
              src={videoUrl}
              poster={workout.image}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full object-cover"
            />
          </div>
        </section>
      )}

      {/* Complete Exercise List */}
      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-[26px] font-medium text-deep-charcoal">
          Exercises ({workout.exercises.length})
        </h2>

        <div className="divide-y divide-neutral-border rounded-2xl border border-neutral-border bg-pure-white">
          {workout.exercises.map((ex, idx) => (
            <div key={ex.id} className="flex items-center gap-4 p-4 sm:px-5">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-soft-mist">
                <Image
                  src={ex.image}
                  alt={ex.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
                  Exercise 0{idx + 1}
                </p>
                <h3 className="font-serif text-[20px] font-semibold text-deep-charcoal">
                  {ex.name}
                </h3>
                <p className="mt-0.5 text-[13px] text-muted-sage">
                  {ex.coachingNote}
                </p>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <p className="text-[14px] font-semibold text-burgundy">
                  {ex.sets} &times; {ex.reps}
                </p>
                <p className="text-[12px] text-muted-sage">
                  {ex.restSeconds}s rest
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
