"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import { TESTIMONIALS } from "@/lib/landing-data";

/** Lightweight, GPU-accelerated Before/After comparison with gentle auto-sweep + drag control. */
function AnimatedBeforeAfter({ label }: { label: string }) {
  const [split, setSplit] = useState(50);
  const [userControlled, setUserControlled] = useState(false);

  useEffect(() => {
    if (userControlled) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let frame = 0;
    let start: number | null = null;
    const tick = (ts: number) => {
      if (start === null) start = ts;
      const elapsed = (ts - start) / 1000;
      // Smooth sine sweep between 28% and 72% every ~6 seconds
      const next = 50 + Math.sin(elapsed * 1.05) * 22;
      setSplit(next);
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [userControlled]);

  return (
    <div className="relative mb-5 mt-1 aspect-[4/3.6] w-full overflow-hidden rounded-xl border border-neutral-border bg-soft-mist select-none">
      {/* After layer (full background — crisp natural tone) */}
      <Image
        src="/images/landing/dream-body-training.jpg"
        alt={`${label} after progress`}
        fill
        sizes="(max-width: 1024px) 100vw, 340px"
        className="object-cover"
      />
      <span className="pointer-events-none absolute right-2.5 top-2.5 z-10 rounded-full bg-burgundy/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-pure-white">
        After
      </span>

      {/* Before layer (clipped dynamically with GPU clip-path) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      >
        <Image
          src="/images/landing/hero-creator.jpg"
          alt={`${label} starting point`}
          fill
          sizes="(max-width: 1024px) 100vw, 340px"
          className="object-cover brightness-95 saturate-75"
        />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-deep-charcoal/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-pure-white">
          Before
        </span>
      </div>

      {/* Moving Divider Handle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 z-20 w-[2px] bg-pure-white shadow"
        style={{ left: `${split}%` }}
      >
        <span className="absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-border bg-pure-white text-burgundy shadow-sm">
          <MoveHorizontal className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* Accessible Interactive Range Overlay */}
      <input
        type="range"
        min={10}
        max={90}
        value={Math.round(split)}
        aria-label={`Compare before and after for ${label}`}
        onPointerDown={() => setUserControlled(true)}
        onChange={(e) => {
          setUserControlled(true);
          setSplit(Number(e.target.value));
        }}
        className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  if (TESTIMONIALS.length === 0) {
    return null;
  }

  const prev = () =>
    setActiveIndex((i) => (i === 0 ? TESTIMONIALS.length - 1 : i - 1));
  const next = () =>
    setActiveIndex((i) => (i === TESTIMONIALS.length - 1 ? 0 : i + 1));

  return (
    <section id="testimonials" className="bg-pure-white py-16 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        {/* Header + Controls */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-[580px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-dark-forest">
              COMMUNITY STORIES
            </p>
            <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-deep-charcoal sm:text-[46px] lg:text-[52px]">
              Real people.{" "}
              <span className="italic font-normal text-burgundy">
                Real journeys.
              </span>
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.65] text-muted-sage">
              Discover the experiences of people who have made movement,
              nutrition and consistency part of their lives.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] border border-neutral-border bg-pure-white text-deep-charcoal transition-colors hover:border-burgundy hover:text-burgundy"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] border border-neutral-border bg-pure-white text-deep-charcoal transition-colors hover:border-burgundy hover:text-burgundy"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Desktop 3-Column Grid / Mobile Single Active Card */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border border-neutral-border bg-pure-white p-7 transition-opacity ${
                idx === activeIndex ? "flex" : "hidden lg:flex"
              }`}
            >
              <div>
                <span
                  aria-hidden="true"
                  className="font-serif text-[44px] leading-none text-burgundy/35"
                >
                  &ldquo;
                </span>

                {item.hasBeforeAfter && (
                  <AnimatedBeforeAfter label={item.name} />
                )}

                <p className="text-[15px] leading-[1.7] text-deep-charcoal/85">
                  {item.quote}
                </p>
              </div>

              <div className="mt-7 border-t border-neutral-border pt-4">
                <p className="font-serif text-[21px] font-medium text-deep-charcoal">
                  {item.name}
                </p>
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-burgundy">
                  {item.offering}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-center text-[12px] text-muted-sage lg:text-left">
          Consented member stories and approved progress photos are managed by
          the platform administrator. Individual experiences vary.
        </p>
      </div>
    </section>
  );
}
