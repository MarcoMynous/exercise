import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { BRAND } from "@/lib/landing-data";

export function CoachMessageCard({ firstName }: { firstName: string }) {
  return (
    <div className="flex flex-col gap-5">
      {/* Intimate Coach Note Card */}
      <section className="rounded-xl border border-sand/60 bg-light-sand/75 p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
            INTENTIONAL GUIDANCE
          </span>
          <span className="rounded bg-cream px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ink-secondary">
            COACH NOTE
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-burgundy/25">
            <Image
              src="/images/landing/hero-creator.jpg"
              alt={BRAND.creatorName}
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
          <div>
            <h5 className="font-serif text-[21px] font-medium leading-tight text-ink">
              {BRAND.creatorName}
            </h5>
            <p className="text-[12.5px] text-ink-secondary">
              {BRAND.creatorTitle}
            </p>
          </div>
        </div>

        <blockquote className="mt-5 border-l-2 border-burgundy pl-4 font-serif text-[19px] italic leading-relaxed text-ink">
          &ldquo;Don&apos;t chase perfect workouts, {firstName}. Just don&apos;t
          disappear on yourself. Show up today and let momentum do the
          rest.&rdquo;
        </blockquote>
      </section>

      {/* Weekly Coaching Check-In Prompt */}
      <Link
        href="/app/progress"
        className="group flex items-center gap-4 rounded-xl border border-olive/25 bg-olive-soft/75 p-5 transition-colors hover:border-olive/50"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-olive text-cream">
          <CalendarCheck className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold text-ink">
            Weekly Coaching Check-In
          </p>
          <p className="mt-0.5 truncate text-[12.5px] text-ink-secondary">
            Submit your metrics, notes &amp; optional progress photos.
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-burgundy">
          Open
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </div>
  );
}
