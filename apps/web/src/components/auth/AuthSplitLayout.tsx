import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { BRAND } from "@/lib/landing-data";

export function AuthSplitLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-pure-white text-deep-charcoal">
      {/* Left 52% — Pure White Authentication Column */}
      <div className="flex w-full flex-col justify-between px-6 py-6 sm:px-10 lg:w-[52%] lg:px-14 lg:py-8">
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="font-serif text-[26px] font-semibold tracking-[0.02em] text-burgundy transition-opacity hover:opacity-80"
          >
            {BRAND.name}.
          </Link>
          <Link
            href="/#journey"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-[13.5px] font-medium text-muted-sage transition-colors hover:text-burgundy"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to explore</span>
          </Link>
        </header>

        <main className="mx-auto my-auto w-full max-w-[400px] py-10">
          {children}
        </main>

        <footer className="flex items-center justify-between text-[12px] text-muted-sage">
          <span>&copy; {new Date().getFullYear()} {BRAND.name}</span>
          <a
            href={`mailto:${BRAND.email}`}
            className="font-medium transition-colors hover:text-burgundy"
          >
            Need help signing in?
          </a>
        </footer>
      </div>

      {/* Right 48% — Pale Sage Visual Brand Panel (Desktop Only so Mobile Form is Immediate) */}
      <aside className="relative hidden overflow-hidden bg-pale-sage lg:block lg:w-[48%]">
        <Image
          src="/images/landing/hero-creator.jpg"
          alt="Fitness creator in burgundy activewear in a sunlit studio"
          fill
          priority
          sizes="48vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-deep-charcoal/75 via-deep-charcoal/15 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-12 text-pure-white">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-pale-sage">
            MOVEMENT · NUTRITION · CONFIDENCE
          </p>
          <h2 className="mt-3 font-serif text-[40px] font-medium leading-[1.08] text-pure-white">
            Show up for{" "}
            <span className="italic font-normal text-pale-sage">yourself.</span>
          </h2>
          <p className="mt-2.5 max-w-sm text-[15px] leading-relaxed text-pure-white/85">
            A little stronger. A little better. Every day.
          </p>
        </div>
      </aside>
    </div>
  );
}
