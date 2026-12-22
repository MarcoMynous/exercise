"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Clock } from "lucide-react";

interface SettingsConsoleProps {
  initialSettings: Record<string, Record<string, unknown>>;
  integrationStatus: {
    neon: boolean;
    smtp: boolean;
    paystack: boolean;
    r2: boolean;
    whatsapp: boolean;
  };
}

export function AdminSettingsConsole({
  initialSettings,
  integrationStatus,
}: SettingsConsoleProps) {
  const router = useRouter();
  const [tab, setTab] = useState<
    "business" | "landing" | "integrations" | "team" | "security"
  >("business");

  const profile = initialSettings.business_profile ?? {};
  const landing = initialSettings.landing_content ?? {};

  const [brandName, setBrandName] = useState(String(profile.brandName ?? "Dream Body"));
  const [supportEmail, setSupportEmail] = useState(
    String(profile.supportEmail ?? "ulonnamugochukwu@gmail.com")
  );
  const [timezone, setTimezone] = useState(String(profile.timezone ?? "Africa/Lagos"));
  const [heroHeadline, setHeroHeadline] = useState(
    String(landing.heroHeadline ?? "Build the body. Build the confidence.")
  );
  const [heroSubcopy, setHeroSubcopy] = useState(
    String(
      landing.heroSubcopy ??
        "Intentional training, nourishing recipes and personal guidance for a stronger, healthier and more confident you."
    )
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const saveGroup = async (key: string, value: Record<string, unknown>) => {
    setSaving(true);
    setSavedNotice(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      if (res.ok) {
        setSavedNotice("Settings saved and logged in Audit History.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const roles = [
    { name: "Owner", desc: "Full business, billing, and configuration access" },
    { name: "Administrator", desc: "Operational management across members and content" },
    { name: "Coach", desc: "Assigned clients, workouts, check-ins, and feedback" },
    { name: "Content Editor", desc: "Recipes, workouts, media library, and publishing" },
    { name: "Finance Manager", desc: "Payments, refunds, and financial reports" },
    { name: "Support Staff", desc: "Member support and permitted reminders" },
  ];

  const integrations = [
    {
      name: "Neon PostgreSQL",
      connected: integrationStatus.neon,
      detail: "Primary database for users, training, recipes, check-ins, and audit logs.",
    },
    {
      name: "Nodemailer SMTP (Email)",
      connected: integrationStatus.smtp,
      detail: "Transactional magic-link sign-in and live admin emails.",
    },
    {
      name: "Paystack Payments",
      connected: integrationStatus.paystack,
      detail: "Add PAYSTACK_SECRET_KEY & webhook secret to activate live NGN checkout.",
    },
    {
      name: "Cloudflare R2 Media",
      connected: integrationStatus.r2,
      detail: "Add R2 bucket credentials for direct high-speed video & photo uploads.",
    },
    {
      name: "WhatsApp Cloud API",
      connected: integrationStatus.whatsapp,
      detail: "Add Meta WhatsApp Business phone ID & permanent token for live WhatsApp reminders.",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
          Settings
        </h1>
        <p className="mt-0.5 text-[14px] text-muted-sage">
          Configure your business profile, landing copy, integrations, and team
          roles.
        </p>
      </div>

      <div className="flex gap-6 overflow-x-auto border-b border-neutral-border">
        {(
          [
            { id: "business", label: "Business Profile" },
            { id: "landing", label: "Landing Page" },
            { id: "integrations", label: "Integrations" },
            { id: "team", label: "Team & Roles" },
            { id: "security", label: "Privacy & Security" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setSavedNotice(null);
            }}
            className={`relative shrink-0 cursor-pointer pb-3 text-[13.5px] font-semibold ${
              tab === t.id
                ? "text-burgundy"
                : "text-muted-sage hover:text-deep-charcoal"
            }`}
          >
            {t.label}
            {tab === t.id && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-burgundy" />
            )}
          </button>
        ))}
      </div>

      {savedNotice && (
        <div className="rounded-xl bg-pale-sage px-4 py-3 text-[13.5px] font-medium text-dark-forest">
          {savedNotice}
        </div>
      )}

      {tab === "business" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveGroup("business_profile", {
              brandName,
              supportEmail,
              timezone,
              currency: "NGN",
            });
          }}
          className="flex max-w-xl flex-col gap-4 rounded-xl border border-neutral-border bg-pure-white p-6"
        >
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold">Brand name</span>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold">Support email</span>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold">Business timezone</span>
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
            />
          </label>
          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="h-10 cursor-pointer rounded-[9px] bg-burgundy px-5 text-[13.5px] font-semibold text-pure-white hover:bg-burgundy-hover"
            >
              {saving ? "Saving..." : "Save Business Profile"}
            </button>
          </div>
        </form>
      )}

      {tab === "landing" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveGroup("landing_content", { heroHeadline, heroSubcopy });
          }}
          className="flex max-w-xl flex-col gap-4 rounded-xl border border-neutral-border bg-pure-white p-6"
        >
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold">Hero headline</span>
            <input
              type="text"
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold">Hero supporting copy</span>
            <textarea
              rows={3}
              value={heroSubcopy}
              onChange={(e) => setHeroSubcopy(e.target.value)}
              className="rounded-[9px] border border-neutral-border p-3 text-[14px]"
            />
          </label>
          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="h-10 cursor-pointer rounded-[9px] bg-burgundy px-5 text-[13.5px] font-semibold text-pure-white hover:bg-burgundy-hover"
            >
              {saving ? "Saving..." : "Save Landing Content"}
            </button>
          </div>
        </form>
      )}

      {tab === "integrations" && (
        <div className="divide-y divide-neutral-border rounded-xl border border-neutral-border bg-pure-white">
          {integrations.map((item) => (
            <div
              key={item.name}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div>
                <h2 className="text-[15px] font-semibold text-deep-charcoal">
                  {item.name}
                </h2>
                <p className="mt-0.5 text-[13px] text-muted-sage">
                  {item.detail}
                </p>
              </div>
              {item.connected ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-pale-sage px-3 py-1 text-[12px] font-semibold text-dark-forest">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-soft-mist px-3 py-1 text-[12px] font-semibold text-muted-sage">
                  <Clock className="h-3.5 w-3.5" /> Awaiting keys
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "team" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {roles.map((r) => (
            <div
              key={r.name}
              className="rounded-xl border border-neutral-border bg-pure-white p-5"
            >
              <h2 className="text-[15px] font-semibold text-deep-charcoal">
                {r.name}
              </h2>
              <p className="mt-1 text-[13px] text-muted-sage">{r.desc}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "security" && (
        <div className="rounded-xl border border-neutral-border bg-pure-white p-6 text-[14px] leading-relaxed text-muted-sage">
          <p className="font-semibold text-deep-charcoal">
            Security &amp; Privacy Guardrails
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              Authentication secrets, magic-link tokens, and payment credentials
              are never exposed in the admin interface.
            </li>
            <li>
              Every complimentary entitlement grant, revocation, program edit,
              and message dispatch is recorded in the immutable Audit History.
            </li>
            <li>
              Private member progress photos are never mixed with the public
              Media Library.
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
