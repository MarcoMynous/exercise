"use client";

import { useState } from "react";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { BRAND, FAQ_ITEMS } from "@/lib/landing-data";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-pure-white py-16 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Intro */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-dark-forest">
                HERE TO HELP
              </p>
              <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-deep-charcoal sm:text-[44px] lg:text-[48px]">
                A few things you might be{" "}
                <span className="italic font-normal text-burgundy">
                  wondering.
                </span>
              </h2>
              <p className="mt-4 text-[15.5px] leading-[1.65] text-muted-sage">
                Everything you need to know before starting your journey.
              </p>
              <a
                href={`mailto:${BRAND.email}`}
                className="mt-7 inline-flex items-center gap-2 text-[14.5px] font-semibold text-burgundy transition-all hover:gap-3"
              >
                Still have questions? Get in touch
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Right Clean Accordion */}
          <div className="lg:col-span-8">
            <div className="border-t border-neutral-border">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openIndex === index;
                return (
                  <div
                    key={item.question}
                    className="border-b border-neutral-border"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left transition-colors hover:text-burgundy"
                    >
                      <span className="text-[16px] font-semibold leading-snug text-deep-charcoal sm:text-[17px]">
                        {item.question}
                      </span>
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center text-burgundy">
                        {isOpen ? (
                          <Minus className="h-4 w-4" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="pb-6 pr-8 text-[15px] leading-[1.7] text-muted-sage">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
