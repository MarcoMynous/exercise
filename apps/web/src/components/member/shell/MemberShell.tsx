"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Bell,
  BookOpen,
  Dumbbell,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogOut,
  TrendingUp,
  User,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { BRAND } from "@/lib/landing-data";
import { NotificationsDrawer } from "@/components/member/shared/NotificationsDrawer";

const NAV_ITEMS = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/training", label: "Training", icon: Dumbbell },
  { href: "/app/cookbook", label: "Cookbook", icon: BookOpen },
  { href: "/app/progress", label: "Progress", icon: TrendingUp },
  { href: "/app/profile", label: "Profile", icon: User },
] as const;

function getInitials(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

function getPageTitle(pathname: string | null): string {
  if (!pathname || pathname === "/app") return "Home";
  if (pathname.startsWith("/app/coaching")) return "Personal Coaching";
  if (pathname.startsWith("/app/training")) return "Training";
  if (pathname.startsWith("/app/cookbook")) return "Cookbook";
  if (pathname.startsWith("/app/progress")) return "Progress";
  if (pathname.startsWith("/app/profile")) return "Profile";
  return "Home";
}

interface MemberShellProps {
  fullName: string;
  email: string;
  accessSummary: string;
  isAdmin?: boolean;
  children: ReactNode;
}

export function MemberShell({
  fullName,
  email,
  accessSummary,
  isAdmin = false,
  children,
}: MemberShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Onboarding, program selection, and the immersive Active Workout Player hide the primary navigation chrome
  if (
    pathname?.startsWith("/app/onboarding") ||
    pathname?.startsWith("/app/choose-program") ||
    pathname?.endsWith("/play")
  ) {
    return <>{children}</>;
  }

  const initials = getInitials(fullName, email);
  const pageTitle = getPageTitle(pathname);

  const handleSignOut = async () => {
    setSigningOut(true);
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  };

  return (
    <div className="flex min-h-dvh bg-pure-white text-deep-charcoal">
      {/* Persistent Desktop Left Sidebar (232px) */}
      <aside
        aria-label="Member navigation"
        className="fixed left-0 top-0 z-40 hidden h-full w-[232px] shrink-0 flex-col justify-between border-r border-neutral-border bg-pure-white px-4 py-6 lg:flex"
      >
        <div className="flex flex-col gap-8">
          <Link
            href="/app"
            className="flex items-center gap-2 rounded-lg px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-burgundy"
            >
              <circle
                cx="14"
                cy="14"
                r="12.5"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M10.5 8.5V19.5M10.5 8.5H14C16.7614 8.5 19 10.7386 19 13.5V14.5C19 17.2614 16.7614 19.5 14 19.5H10.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-serif text-[22px] font-semibold tracking-tight text-burgundy">
              {BRAND.name}
            </span>
          </Link>

          <nav className="flex flex-col gap-1">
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
                  className={`flex min-h-[44px] items-center gap-3.5 rounded-xl px-4 text-[14px] font-semibold transition-colors duration-150 ${
                    isActive
                      ? "bg-burgundy-tint text-burgundy"
                      : "text-muted-sage hover:bg-soft-mist hover:text-deep-charcoal"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-3">
          {isAdmin && (
            <Link
              href="/admin"
              className="flex min-h-[42px] items-center gap-3 rounded-xl bg-burgundy-tint px-4 text-[13.5px] font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-pure-white"
            >
              <LayoutDashboard className="h-[17px] w-[17px]" strokeWidth={1.8} />
              <span>Admin Workspace</span>
            </Link>
          )}
          <a
            href={`mailto:${BRAND.email}`}
            className="flex min-h-[44px] items-center gap-3.5 rounded-xl px-4 text-[14px] font-normal text-muted-sage transition-colors hover:bg-soft-mist hover:text-deep-charcoal"
          >
            <HelpCircle className="h-[18px] w-[18px]" strokeWidth={1.7} />
            <span>Help and support</span>
          </a>

          <div className="flex items-center justify-between gap-2 border-t border-neutral-border px-2 pt-4">
            <Link
              href="/app/profile"
              className="flex min-w-0 items-center gap-2.5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pale-sage text-[13px] font-semibold text-deep-charcoal">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-semibold text-deep-charcoal">
                  {fullName}
                </p>
                <p className="truncate text-[12px] text-muted-sage">
                  {accessSummary}
                </p>
              </div>
            </Link>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-sage transition-colors hover:bg-soft-mist hover:text-burgundy disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0 lg:pl-[232px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-border bg-pure-white/95 px-5 backdrop-blur-sm lg:px-12">
          <div className="flex items-center gap-2.5">
            <Link
              href="/app"
              className="font-serif text-[21px] font-semibold text-burgundy lg:hidden"
            >
              {BRAND.name}
            </Link>
            <span className="hidden text-[14px] font-semibold text-muted-sage lg:inline">
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label="Open notifications"
              className="relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-neutral-border bg-pure-white text-deep-charcoal transition-colors hover:bg-soft-mist"
            >
              <Bell className="h-[19px] w-[19px]" strokeWidth={1.7} />
              <span
                aria-hidden="true"
                className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-burgundy"
              />
            </button>

            <Link
              href="/app/profile"
              aria-label={`${fullName} profile`}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-pale-sage text-[13.5px] font-semibold text-deep-charcoal transition-opacity hover:opacity-85"
            >
              {initials}
            </Link>
          </div>
        </header>

        <main className="flex-1 px-5 py-7 lg:px-12 lg:py-8">
          <div className="mx-auto max-w-[1040px]">{children}</div>
        </main>
      </div>

      {/* Mobile 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Mobile member navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-border bg-pure-white/95 backdrop-blur-md lg:hidden"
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
                  isActive ? "font-semibold text-burgundy" : "text-muted-sage"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <NotificationsDrawer
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </div>
  );
}
