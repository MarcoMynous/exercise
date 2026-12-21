"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TESTIMONIALS } from "@/lib/landing-data";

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
    <section id="testimonials" className="bg-light-sand py-16 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        {/* Header + Controls */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-[580px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-burgundy">
              COMMUNITY STORIES
            </p>
            <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-burgundy sm:text-[46px] lg:text-[52px]">
              Real people.{" "}
              <span className="italic font-normal">Real journeys.</span>
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.65] text-ink/80">
              Discover the experiences of people who have made movement,
              nutrition and consistency part of their lives.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-sand bg-cream text-burgundy transition-colors hover:border-burgundy"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-sand bg-cream text-burgundy transition-colors hover:border-burgundy"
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
              className={`flex flex-col justify-between rounded-lg border border-sand/60 bg-cream p-7 transition-opacity ${
                idx === activeIndex ? "flex" : "hidden lg:flex"
              }`}
            >
              <div>
                <span
                  aria-hidden="true"
                  className="font-serif text-[48px] leading-none text-burgundy/40"
                >
                  &ldquo;
                </span>

                {item.hasBeforeAfter && (
                  <div className="mb-5 mt-1 grid grid-cols-2 gap-2">
                    <div className="flex aspect-[4/4.5] items-end rounded border border-sand/50 bg-light-sand/80 p-2.5">
                      <span className="rounded bg-ink/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-cream">
                        Before
                      </span>
                    </div>
                    <div className="flex aspect-[4/4.5] items-end rounded border border-sand/50 bg-light-sand/80 p-2.5">
                      <span className="rounded bg-burgundy/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-cream">
                        After
                      </span>
                    </div>
                  </div>
                )}

                <p className="text-[15px] leading-[1.7] text-ink/85">
                  {item.quote}
                </p>
              </div>

              <div className="mt-7 border-t border-sand/45 pt-4">
                <p className="font-serif text-[21px] font-medium text-ink">
                  {item.name}
                </p>
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-burgundy">
                  {item.offering}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-center text-[12px] text-ink-muted lg:text-left">
          Consented member stories and approved progress photos are managed by
          the platform administrator. Individual experiences vary.
        </p>
      </div>
    </section>
  );
}
