"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CreditCard,
  Dumbbell,
  Users,
} from "lucide-react";

export interface OverviewData {
  totalRevenueNgn: number;
  trainingRevenueNgn: number;
  cookbookRevenueNgn: number;
  totalMembers: number;
  activeEnrollments: number;
  publishedRecipesCount: number;
  pendingCheckInsCount: number;
  pendingPaymentsCount: number;
  recentMembers: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  }[];
  recentAudit: {
    id: string;
    action: string;
    actorEmail: string;
    details: string;
    createdAt: string;
  }[];
}

function formatNgn(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

export function OverviewDashboard({ data }: { data: OverviewData }) {
  const [range, setRange] = useState<"month" | "30d" | "all">("month");

  const attentionItems = [
    {
      title: "Check-ins awaiting review",
      count: data.pendingCheckInsCount,
      action: "Review →",
      href: "/admin/check-ins",
    },
    {
      title: "Pending payment verification",
      count: data.pendingPaymentsCount,
      action: "Inspect →",
      href: "/admin/payments",
    },
    {
      title: "Active training enrollments",
      count: data.activeEnrollments,
      action: "Manage training →",
      href: "/admin/training",
    },
    {
      title: "Published cookbook recipes",
      count: data.publishedRecipesCount,
      action: "Open Cookbook →",
      href: "/admin/cookbook",
    },
  ];

  const chartBars = [
    { label: "W1", training: 35, cookbook: 18 },
    { label: "W2", training: 52, cookbook: 24 },
    { label: "W3", training: 46, cookbook: 30 },
    { label: "W4", training: 68, cookbook: 34 },
  ];

  return (
    <div className="flex flex-col gap-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[34px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
            Good morning, Coach.
          </h1>
          <p className="mt-1 text-[14.5px] text-muted-sage">
            Here&apos;s what&apos;s happening with your business today.
          </p>
        </div>

        <div className="inline-flex rounded-[10px] border border-neutral-border bg-soft-mist p-1">
          {(
            [
              { id: "month", label: "This month" },
              { id: "30d", label: "Last 30 days" },
              { id: "all", label: "All time" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`cursor-pointer rounded-[7px] px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                range === opt.id
                  ? "bg-pure-white text-burgundy shadow-xs"
                  : "text-muted-sage hover:text-deep-charcoal"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Clickable KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/admin/payments"
          className="group rounded-xl border border-neutral-border bg-pure-white p-5 transition-colors hover:border-burgundy/40"
        >
          <div className="flex items-center justify-between text-muted-sage">
            <span className="text-[12.5px] font-semibold">Total revenue</span>
            <CreditCard className="h-4 w-4 text-burgundy" />
          </div>
          <p className="mt-2.5 text-[28px] font-semibold tabular-nums text-deep-charcoal">
            {formatNgn(data.totalRevenueNgn)}
          </p>
          <p className="mt-1 text-[12.5px] text-dark-forest">
            Verified Paystack ledger
          </p>
        </Link>

        <Link
          href="/admin/members"
          className="group rounded-xl border border-neutral-border bg-pure-white p-5 transition-colors hover:border-burgundy/40"
        >
          <div className="flex items-center justify-between text-muted-sage">
            <span className="text-[12.5px] font-semibold">Total members</span>
            <Users className="h-4 w-4 text-dark-forest" />
          </div>
          <p className="mt-2.5 text-[28px] font-semibold tabular-nums text-deep-charcoal">
            {data.totalMembers}
          </p>
          <p className="mt-1 text-[12.5px] text-muted-sage">
            Registered accounts
          </p>
        </Link>

        <Link
          href="/admin/training"
          className="group rounded-xl border border-neutral-border bg-pure-white p-5 transition-colors hover:border-burgundy/40"
        >
          <div className="flex items-center justify-between text-muted-sage">
            <span className="text-[12.5px] font-semibold">Training revenue</span>
            <Dumbbell className="h-4 w-4 text-burgundy" />
          </div>
          <p className="mt-2.5 text-[28px] font-semibold tabular-nums text-deep-charcoal">
            {formatNgn(data.trainingRevenueNgn)}
          </p>
          <p className="mt-1 text-[12.5px] text-muted-sage tabular-nums">
            {data.activeEnrollments} active enrollments
          </p>
        </Link>

        <Link
          href="/admin/cookbook"
          className="group rounded-xl border border-neutral-border bg-pure-white p-5 transition-colors hover:border-burgundy/40"
        >
          <div className="flex items-center justify-between text-muted-sage">
            <span className="text-[12.5px] font-semibold">Cookbook revenue</span>
            <BookOpen className="h-4 w-4 text-dark-forest" />
          </div>
          <p className="mt-2.5 text-[28px] font-semibold tabular-nums text-deep-charcoal">
            {formatNgn(data.cookbookRevenueNgn)}
          </p>
          <p className="mt-1 text-[12.5px] text-muted-sage tabular-nums">
            {data.publishedRecipesCount} published recipes
          </p>
        </Link>
      </section>

      {/* Main Split: Revenue Chart + Needs Your Attention */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Revenue Performance Chart */}
        <section className="rounded-xl border border-neutral-border bg-pure-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-deep-charcoal">
                Revenue performance
              </h2>
              <p className="text-[12.5px] text-muted-sage">
                Training vs. Cookbook mix (connect live Paystack to stream daily totals)
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] font-medium text-muted-sage">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-burgundy" />
                Training
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-soft-sage" />
                Cookbook
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-44 items-end justify-between gap-6 px-3">
            {chartBars.map((bar) => (
              <div
                key={bar.label}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <div className="flex h-36 w-full max-w-[64px] items-end justify-center gap-1.5">
                  <div
                    style={{ height: `${bar.training}%` }}
                    className="w-1/2 rounded-t-[6px] bg-burgundy"
                  />
                  <div
                    style={{ height: `${bar.cookbook}%` }}
                    className="w-1/2 rounded-t-[6px] bg-soft-sage"
                  />
                </div>
                <span className="text-[12px] font-semibold text-muted-sage">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Needs Your Attention */}
        <section className="rounded-xl border border-neutral-border bg-pure-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-burgundy" />
            <h2 className="text-[16px] font-semibold text-deep-charcoal">
              Needs your attention
            </h2>
          </div>

          <div className="mt-4 divide-y divide-neutral-border">
            {attentionItems.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-center justify-between gap-3 py-3.5 transition-colors hover:bg-soft-mist/50"
              >
                <div>
                  <p className="text-[14px] font-semibold text-deep-charcoal group-hover:text-burgundy">
                    {item.title}
                  </p>
                  <p className="text-[12.5px] tabular-nums text-muted-sage">
                    {item.count} {item.count === 1 ? "item" : "items"}
                  </p>
                </div>
                <span className="shrink-0 text-[13px] font-semibold text-burgundy">
                  {item.action}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Split: Recent Registrations + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-neutral-border bg-pure-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-deep-charcoal">
              Recent registrations
            </h2>
            <Link
              href="/admin/members"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-burgundy hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.recentMembers.length === 0 ? (
            <p className="mt-4 text-[13.5px] text-muted-sage">
              No members registered yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-neutral-border">
              {data.recentMembers.map((m) => (
                <Link
                  key={m.id}
                  href={`/admin/members/${m.id}`}
                  className="flex items-center justify-between gap-3 py-3 hover:bg-soft-mist/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-deep-charcoal">
                      {m.name || "Member"}
                    </p>
                    <p className="truncate text-[12.5px] text-muted-sage">
                      {m.email}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12px] text-muted-sage">
                    {new Date(m.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-neutral-border bg-pure-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-deep-charcoal">
              Recent admin activity
            </h2>
            <Link
              href="/admin/activity"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-burgundy hover:underline"
            >
              Audit log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.recentAudit.length === 0 ? (
            <p className="mt-4 text-[13.5px] text-muted-sage">
              Administrative actions (grants, publishing, reminders) will appear
              here automatically.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-neutral-border">
              {data.recentAudit.map((log) => (
                <div key={log.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-soft-mist px-2 py-0.5 text-[11.5px] font-semibold text-deep-charcoal">
                      {log.action}
                    </span>
                    <span className="text-[11.5px] text-muted-sage">
                      {new Date(log.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-muted-sage">
                    {log.details}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
