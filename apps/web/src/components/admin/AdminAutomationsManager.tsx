"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, X } from "lucide-react";

export interface AutomationRuleDTO {
  id: string;
  name: string;
  triggerKey: string;
  audience: string;
  channel: string;
  scheduleLabel: string;
  templateBody: string;
  stopOnComplete: boolean;
  isActive: boolean;
}

export function AdminAutomationsManager({
  rules,
}: {
  rules: AutomationRuleDTO[];
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [triggerKey, setTriggerKey] = useState("check_in_overdue");
  const [audience, setAudience] = useState("Active Personal Coaching clients");
  const [channel, setChannel] = useState<"email" | "whatsapp" | "both">("email");
  const [scheduleLabel, setScheduleLabel] = useState("Daily at 9:00 AM");
  const [templateBody, setTemplateBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [runningJob, setRunningJob] = useState<null | "digest" | "reminders">(null);
  const [jobNotice, setJobNotice] = useState<string | null>(null);

  const triggerManualJob = async (job: "digest" | "reminders") => {
    setRunningJob(job);
    setJobNotice(null);
    try {
      const endpoint =
        job === "digest" ? "/api/cron/daily-digest" : "/api/cron/reminders";
      const res = await fetch(endpoint, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not execute scheduled job.");
      }
      if (job === "digest") {
        setJobNotice(
          `Daily Business Digest sent to ${data.sentTo} (${data.checkInsAwaitingReview} check-ins awaiting review).`
        );
      } else {
        setJobNotice(
          `Automated reminders run completed: ${data.dispatched} sent, ${data.skipped} skipped.`
        );
      }
      router.refresh();
    } catch (err) {
      setJobNotice(
        err instanceof Error ? err.message : "Failed to run cron job."
      );
    } finally {
      setRunningJob(null);
    }
  };

  const activeCount = rules.filter((r) => r.isActive).length;

  const toggleRule = async (rule: AutomationRuleDTO) => {
    await fetch("/api/admin/automations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: rule.id, isActive: !rule.isActive }),
    });
    router.refresh();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          triggerKey,
          audience,
          channel,
          scheduleLabel,
          templateBody,
          stopOnComplete: true,
        }),
      });
      if (res.ok) {
        setShowCreate(false);
        setName("");
        setTemplateBody("");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
            Automations
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-sage">
            {activeCount} active workflows — reminders stop automatically when a
            member completes their task.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover"
        >
          <Plus className="h-4 w-4" />
          New rule
        </button>
      </div>

      {/* Rules List */}
      <div className="divide-y divide-neutral-border rounded-xl border border-neutral-border bg-pure-white">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className="flex flex-wrap items-center justify-between gap-4 p-5"
          >
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[15px] font-semibold text-deep-charcoal">
                  {rule.name}
                </h2>
                <span className="rounded-full bg-soft-mist px-2.5 py-0.5 text-[11px] font-semibold uppercase text-muted-sage">
                  {rule.channel}
                </span>
              </div>
              <p className="mt-1 text-[13px] text-muted-sage">
                {rule.scheduleLabel} · {rule.audience}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={rule.isActive}
              onClick={() => toggleRule(rule)}
              className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
                rule.isActive ? "bg-burgundy" : "bg-neutral-border"
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-pure-white shadow-xs transition-transform ${
                  rule.isActive ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* Daily Admin Digest Preview + Instant Trigger */}
      <section className="rounded-2xl bg-pale-sage p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="text-[11.5px] font-semibold uppercase tracking-[1.4px] text-burgundy">
              VERCEL CRON · DAILY AT 7:30 AM WAT
            </span>
            <h2 className="mt-1 font-serif text-[26px] font-medium text-deep-charcoal">
              Good morning, Coach.
            </h2>
            <p className="mt-1 max-w-xl text-[14px] text-deep-charcoal/85">
              Every morning, Vercel Cron summarizes yesterday&apos;s verified
              sales, new registrations, and check-ins awaiting review — without
              ever exposing private member measurements or photos inside email.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={runningJob !== null}
              onClick={() => triggerManualJob("digest")}
              className="inline-flex h-10 cursor-pointer items-center rounded-[9px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
            >
              {runningJob === "digest" ? "Sending..." : "Send Digest Now"}
            </button>
            <button
              type="button"
              disabled={runningJob !== null}
              onClick={() => triggerManualJob("reminders")}
              className="inline-flex h-10 cursor-pointer items-center rounded-[9px] border border-soft-sage bg-pure-white px-4 text-[13px] font-semibold text-deep-charcoal hover:bg-soft-mist disabled:opacity-60"
            >
              {runningJob === "reminders" ? "Running..." : "Run Reminders Now"}
            </button>
          </div>
        </div>

        {jobNotice && (
          <p className="mt-4 rounded-xl bg-pure-white/90 px-4 py-3 text-[13px] font-medium text-dark-forest">
            {jobNotice}
          </p>
        )}
      </section>

      {/* New Rule Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl bg-pure-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h2 className="text-[18px] font-semibold text-deep-charcoal">
                New Automation Rule
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 flex flex-col gap-3.5">
              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Rule name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">Trigger</span>
                  <select
                    value={triggerKey}
                    onChange={(e) => setTriggerKey(e.target.value)}
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[13.5px]"
                  >
                    <option value="check_in_overdue">Check-in overdue</option>
                    <option value="workout_inactivity">Workout inactivity</option>
                    <option value="program_expiring">Program expiring</option>
                    <option value="incomplete_onboarding">Incomplete onboarding</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold">Channel</span>
                  <select
                    value={channel}
                    onChange={(e) =>
                      setChannel(e.target.value as "email" | "whatsapp" | "both")
                    }
                    className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[13.5px]"
                  >
                    <option value="email">Email</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="both">Both</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Schedule</span>
                <input
                  type="text"
                  required
                  value={scheduleLabel}
                  onChange={(e) => setScheduleLabel(e.target.value)}
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Audience</span>
                <input
                  type="text"
                  required
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Message template</span>
                <textarea
                  rows={3}
                  required
                  value={templateBody}
                  onChange={(e) => setTemplateBody(e.target.value)}
                  className="rounded-[9px] border border-neutral-border p-3 text-[13.5px]"
                />
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="h-10 rounded-[9px] border border-neutral-border px-4 text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white"
                >
                  {saving ? "Saving..." : "Create Rule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
