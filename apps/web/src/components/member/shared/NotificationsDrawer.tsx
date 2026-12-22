"use client";

import Link from "next/link";
import { CalendarCheck, Dumbbell, Sparkles, X } from "lucide-react";

const SAMPLE_NOTIFICATIONS = [
  {
    id: "n-1",
    group: "Today",
    title: "Lower Body Strength is up next",
    body: "Week 3 · Day 2 (35 min) is ready whenever you are.",
    href: "/app/training/workouts/lower-body-strength",
    unread: true,
    icon: Dumbbell,
  },
  {
    id: "n-2",
    group: "This Week",
    title: "Weekly check-in opens Sunday",
    body: "Take two minutes to share how your week felt with your coach.",
    href: "/app/progress/check-in",
    unread: true,
    icon: CalendarCheck,
  },
  {
    id: "n-3",
    group: "Earlier",
    title: "Welcome to Dream Body",
    body: "Your onboarding preferences have been saved to your dashboard.",
    href: "/app/profile",
    unread: false,
    icon: Sparkles,
  },
] as const;

export function NotificationsDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Notifications"
      className="fixed inset-0 z-50 flex justify-end bg-deep-charcoal/30 backdrop-blur-[1px]"
    >
      <div
        className="flex-1"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="flex h-full w-full max-w-[380px] flex-col border-l border-neutral-border bg-pure-white shadow-xl">
        <div className="flex h-16 items-center justify-between border-b border-neutral-border px-6">
          <h2 className="font-serif text-[22px] font-semibold text-deep-charcoal">
            Notifications
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted-sage hover:bg-soft-mist hover:text-deep-charcoal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {SAMPLE_NOTIFICATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onClose}
                className="flex items-start gap-3.5 rounded-xl border border-neutral-border p-4 transition-colors hover:bg-soft-mist"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pale-sage text-dark-forest">
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[1.2px] text-muted-sage">
                      {item.group}
                    </span>
                    {item.unread && (
                      <span className="h-2 w-2 rounded-full bg-burgundy" />
                    )}
                  </div>
                  <p className="mt-1 text-[14px] font-semibold text-deep-charcoal">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-snug text-muted-sage">
                    {item.body}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
