"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Bell,
  BookOpen,
  Dumbbell,
  HelpCircle,
  Home,
  LogOut,
  TrendingUp,
  User,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { BRAND } from "@/lib/landing-data";

const NAV_ITEMS = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/training", label: "Training", icon: Dumbbell },
  { href: "/app/cookbook", label: "Cookbook", icon: BookOpen },
  { href: "/app/progress", label: "Progress", icon: TrendingUp },
  { href: "/app/profile", label: "Profile", icon: User },
] as const;

interface MemberShellProps {
  firstName: string;
  fullName: string;
  email: string;
  children: ReactNode;
}

export function MemberShell({
  firstName,
  fullName,
  email,
  children,
}: MemberShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  // Do not wrap the dedicated onboarding experience in the dashboard chrome
  if (pathname?.startsWith("/app/onboarding")) {
    return <>{children}</>;
  }

  const handleSignOut = async () => {
    setSigningOut(true);
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  };

  return (
    <div className="min-h-dvh bg-cream text-ink">
      {/* DESKTOP FIXED LEFT SIDEBAR (w-64, Light Sand #F0E4D8) */}
      <aside className="fixed left-0 top-0 z-40 hidden h-full w-64 flex-col justify-between border-r border-sand/60 bg-light-sand p-6 lg:flex">
        <div className="flex flex-col gap-9">
          {/* Brand Wordmark */}
          <Link
            href="/app"
            className="px-2 font-serif text-[26px] font-semibold tracking-[0.04em] text-burgundy"
          >
            {BRAND.name}
          </Link>

          {/* 5 Core Member Tabs */}
          <nav aria-label="Member navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const isActive =
                href === "/app"
                  ? pathname === "/app"
                  : pathname?.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[14px] font-medium transition-colors ${
                    isActive
                      ? "bg-burgundy text-cream shadow-sm"
                      : "text-ink/80 hover:bg-cream/70 hover:text-burgundy"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Support & Logout */}
        <div className="flex flex-col gap-1 border-t border-sand/60 pt-4">
          <a
            href={`mailto:${BRAND.email}`}
            className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[14px] font-medium text-ink-secondary transition-colors hover:bg-cream/70 hover:text-burgundy"
          >
            <HelpCircle className="h-[18px] w-[18px]" strokeWidth={1.75} />
            <span>Help</span>
          </a>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-[14px] font-medium text-ink-secondary transition-colors hover:bg-cream/70 hover:text-burgundy disabled:opacity-50"
          >
            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} />
            <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </aside>

      {/* MAIN SHELL COLUMN */}
      <div className="flex min-h-dvh flex-col pb-20 lg:pb-0 lg:pl-64">
        {/* STICKY TOP HEADER BAR */}
        <header className="sticky top-0 z-30 h-20 border-b border-sand/45 bg-cream/90 backdrop-blur-md">
          <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-5 sm:px-6 lg:px-10">
            <div className="flex items-center gap-3">
              <Link
                href="/app"
                className="font-serif text-[22px] font-semibold tracking-[0.04em] text-burgundy lg:hidden"
              >
                {BRAND.name}
              </Link>
              <div className="hidden flex-col lg:flex">
                <h1 className="text-[17px] font-semibold leading-snug text-ink">
                  Welcome back, {firstName}
                </h1>
                <p className="text-[12.5px] text-ink-secondary">
                  {BRAND.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/app/progress"
                aria-label="Weekly check-in & notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-light-sand hover:text-burgundy"
              >
                <Bell className="h-[19px] w-[19px]" strokeWidth={1.75} />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-burgundy" />
              </Link>

              <Link
                href="/app/profile"
                className="flex items-center gap-2.5 rounded-full border border-sand/60 bg-white py-1 pl-1 pr-3 transition-colors hover:border-burgundy/40"
              >
                <div className="relative h-8 w-8 overflow-hidden rounded-full bg-light-sand">
                  <Image
                    src="/images/landing/hero-creator.jpg"
                    alt={fullName}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </div>
                <span className="hidden text-[13px] font-semibold text-ink sm:inline-block">
                  {fullName || email.split("@")[0]}
                </span>
              </Link>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-7 sm:px-6 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>

      {/* MOBILE 5-TAB BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Mobile member navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-sand/60 bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-5 py-2 text-center">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/app"
                ? pathname === "/app"
                : pathname?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-1 text-[11px] font-medium transition-colors ${
                  isActive ? "font-semibold text-burgundy" : "text-ink-muted"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
