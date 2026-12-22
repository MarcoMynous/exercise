import Image from "next/image";
import { ArrowRight, Instagram } from "lucide-react";
import { BRAND } from "@/lib/landing-data";
import { Reveal } from "./Reveal";

export function MeetYourCoachSection() {
  return (
    <section id="about" className="bg-pure-white py-16 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-soft-mist">
              <Image
                src="/images/landing/hero-creator.jpg"
                alt="Portrait of the creator behind Dream Body"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-7">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-dark-forest">
              MEET YOUR COACH
            </p>
            <h2 className="mt-4 font-serif text-[38px] font-medium leading-[1.1] text-deep-charcoal sm:text-[46px] lg:text-[52px]">
              I&apos;m here to help you become your{" "}
              <span className="italic font-normal text-burgundy">
                strongest self.
              </span>
            </h2>

            <div className="mt-6 space-y-4 text-[15.5px] leading-[1.75] text-muted-sage sm:text-[16.5px]">
              <p>
                I believe fitness is about more than how you look. It&apos;s
                about how you feel, how you show up for yourself and the habits
                you build along the way.
              </p>
              <p>
                My approach brings together intentional movement, balanced
                nutrition and sustainable progress. I&apos;m here to help you
                build a lifestyle that feels right for you.
              </p>
            </div>

            <div className="mt-8 border-t border-neutral-border pt-6">
              <p className="font-serif text-[26px] italic font-medium text-burgundy">
                {BRAND.creatorName}
              </p>
              <p className="mt-0.5 text-[13px] font-medium tracking-[0.04em] text-muted-sage">
                {BRAND.creatorTitle}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-6">
              <a
                href="#personal-coaching"
                className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-burgundy transition-all duration-200 hover:gap-3"
              >
                Explore Personal Coaching
                <ArrowRight className="h-4 w-4" />
              </a>

              <div className="flex items-center gap-4 border-l border-neutral-border pl-6 text-[13px] font-medium text-muted-sage">
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-burgundy"
                >
                  <Instagram className="h-4 w-4" />
                  Instagram
                </a>
                <a
                  href={BRAND.tiktokUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-burgundy"
                >
                  TikTok
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
