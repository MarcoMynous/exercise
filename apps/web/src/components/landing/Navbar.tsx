"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { BRAND, NAV_LINKS } from "@/lib/landing-data";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("#home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-pure-white/95 backdrop-blur-sm transition-colors duration-200 ${
        scrolled ? "border-b border-neutral-border" : "border-b border-neutral-border/50"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between px-5 sm:px-6 lg:px-16">
        {/* Brand Wordmark */}
        <a
          href="#home"
          onClick={() => setActiveHref("#home")}
          className="font-serif text-[26px] font-semibold tracking-[0.02em] text-burgundy transition-opacity hover:opacity-85"
        >
          {BRAND.name}.
        </a>

        {/* Desktop Centered Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-9 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setActiveHref(item.href)}
                className={`relative py-1 text-[14px] font-medium tracking-[0.01em] transition-colors ${
                  isActive
                    ? "text-burgundy"
                    : "text-deep-charcoal/80 hover:text-burgundy"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-burgundy"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <a
            href="/sign-in"
            className="inline-flex h-11 items-center justify-center rounded-[10px] border border-neutral-border px-5 text-[14px] font-semibold text-deep-charcoal transition-colors hover:border-burgundy/40 hover:bg-soft-mist hover:text-burgundy"
          >
            Sign In
          </a>
          <a
            href="#journey"
            className="inline-flex h-11 items-center justify-center rounded-[10px] bg-burgundy px-6 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
          >
            Get Started
          </a>
        </div>

        {/* Mobile Right Actions */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <a
            href="#journey"
            className="inline-flex h-10 items-center justify-center rounded-[10px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
          >
            Get Started
          </a>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-neutral-border text-deep-charcoal transition-colors hover:bg-soft-mist"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Clean White Drawer */}
      {mobileOpen && (
        <div className="border-t border-neutral-border bg-pure-white px-5 pb-7 pt-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => {
                  setActiveHref(item.href);
                  setMobileOpen(false);
                }}
                className="border-b border-neutral-border/70 py-3.5 text-[15px] font-medium text-deep-charcoal transition-colors hover:text-burgundy"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-3">
            <a
              href="/sign-in"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-[10px] border border-neutral-border text-[14px] font-semibold text-deep-charcoal hover:bg-soft-mist"
            >
              Sign In
            </a>
            <a
              href="#journey"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-12 items-center justify-center rounded-[10px] bg-burgundy text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover"
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
