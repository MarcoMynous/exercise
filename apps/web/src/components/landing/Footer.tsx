import { Instagram } from "lucide-react";
import { BRAND } from "@/lib/landing-data";

export function Footer() {
  return (
    <footer className="border-t border-neutral-border bg-soft-mist text-deep-charcoal">
      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-6 lg:px-16 lg:py-20">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1 — Brand */}
          <div className="lg:col-span-4">
            <a
              href="#home"
              className="font-serif text-[28px] font-semibold tracking-[0.02em] text-burgundy"
            >
              {BRAND.name}.
            </a>
            <p className="mt-2 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-dark-forest">
              {BRAND.tagline}
            </p>
            <p className="mt-4 max-w-[320px] text-[14px] leading-[1.7] text-muted-sage">
              Fitness, nutrition and personal guidance for intentional training,
              nourishing recipes and sustainable progress.
            </p>
            <div className="mt-6 flex items-center gap-5 text-[13px] font-semibold text-deep-charcoal">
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

          {/* Column 2 — Explore */}
          <div className="lg:col-span-3">
            <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-dark-forest">
              Explore
            </h3>
            <ul className="mt-4 space-y-3 text-[14px] text-muted-sage">
              <li>
                <a href="#personal-coaching" className="hover:text-burgundy">
                  Personal Coaching
                </a>
              </li>
              <li>
                <a href="#programs" className="hover:text-burgundy">
                  Dream Body Programs
                </a>
              </li>
              <li>
                <a href="#cookbook" className="hover:text-burgundy">
                  Cookbook
                </a>
              </li>
              <li>
                <a href="#bundles" className="hover:text-burgundy">
                  Wellness Bundles
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3 — Support */}
          <div className="lg:col-span-3">
            <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-dark-forest">
              Support
            </h3>
            <ul className="mt-4 space-y-3 text-[14px] text-muted-sage">
              <li>
                <a href={`mailto:${BRAND.email}`} className="hover:text-burgundy">
                  Help &amp; Support
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-burgundy">
                  FAQ
                </a>
              </li>
              <li>
                <a href="/sign-in" className="hover:text-burgundy">
                  Member Sign In
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-burgundy">
                  About
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4 — Legal */}
          <div className="lg:col-span-2">
            <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-dark-forest">
              Legal
            </h3>
            <ul className="mt-4 space-y-3 text-[14px] text-muted-sage">
              <li>
                <a href="#faq" className="hover:text-burgundy">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-burgundy">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-burgundy">
                  Refund Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-neutral-border pt-7 text-[12.5px] text-muted-sage sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <p>Currency: NGN (&#8358;) &middot; Payments secured by Paystack</p>
        </div>
      </div>
    </footer>
  );
}
