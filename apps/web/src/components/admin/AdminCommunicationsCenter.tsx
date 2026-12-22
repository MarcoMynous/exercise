"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Send } from "lucide-react";

export interface MessageLogDTO {
  id: string;
  recipientLabel: string;
  channel: string;
  subject: string;
  body: string;
  status: string;
  sentBy: string;
  createdAt: string;
}

export interface SimpleMemberDTO {
  id: string;
  name: string;
  email: string;
}

const TEMPLATES = [
  {
    key: "overdue_checkin",
    label: "Overdue check-in reminder",
    subject: "Your weekly Dream Body check-in is due",
    body: "Hi {{first_name}}! Just a friendly reminder that your weekly check-in is due. Please log in to your dashboard and complete it when you can. Looking forward to hearing how your week went!",
  },
  {
    key: "workout_nudge",
    label: "Gentle workout encouragement",
    subject: "Ready for your next session?",
    body: "Hi {{first_name}}, checking in from Dream Body! Even one intentional 25-minute session keeps your momentum strong this week.",
  },
  {
    key: "new_recipe",
    label: "New recipe announcement",
    subject: "A fresh nourishing recipe is live in your Cookbook",
    body: "Hi {{first_name}}, we just published a new high-protein recipe in your Dream Body Cookbook. Open your dashboard to explore it today.",
  },
];

export function AdminCommunicationsCenter({
  members,
  logs,
}: {
  members: SimpleMemberDTO[];
  logs: MessageLogDTO[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"compose" | "logs" | "templates">("compose");
  const [recipientId, setRecipientId] = useState<string>(members[0]?.id ?? "");
  const [channel, setChannel] = useState<"email" | "whatsapp" | "both">("email");
  const [templateKey, setTemplateKey] = useState("overdue_checkin");
  const [subject, setSubject] = useState(TEMPLATES[0].subject);
  const [body, setBody] = useState(TEMPLATES[0].body);
  const [sending, setSending] = useState(false);
  const [resultNote, setResultNote] = useState<string | null>(null);

  const selectedMember = members.find((m) => m.id === recipientId);
  const firstName = selectedMember?.name?.split(" ")[0] || "there";
  const resolvedPreview = body.replace(/\{\{first_name\}\}/g, firstName);

  const applyTemplate = (key: string) => {
    setTemplateKey(key);
    const tpl = TEMPLATES.find((t) => t.key === key);
    if (tpl) {
      setSubject(tpl.subject);
      setBody(tpl.body);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    setSending(true);
    setResultNote(null);
    try {
      const res = await fetch("/api/admin/communications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientUserId: selectedMember.id,
          recipientEmail: selectedMember.email,
          recipientLabel: `${selectedMember.name} (${selectedMember.email})`,
          channel,
          templateKey,
          subject,
          body: resolvedPreview,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setResultNote(data.note || "Message sent and logged.");
        router.refresh();
      } else {
        setResultNote(data.error || "Could not send message.");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
          Communications
        </h1>
        <p className="mt-0.5 text-[14px] text-muted-sage">
          Send live emails via SMTP and prepare WhatsApp Business reminders.
        </p>
      </div>

      <div className="flex gap-6 border-b border-neutral-border">
        {(
          [
            { id: "compose", label: "Composer" },
            { id: "logs", label: `Delivery Logs (${logs.length})` },
            { id: "templates", label: "Templates" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`relative cursor-pointer pb-3 text-[13.5px] font-semibold ${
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

      {tab === "compose" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSend}
            className="flex flex-col gap-4 rounded-xl border border-neutral-border bg-pure-white p-6 lg:col-span-7"
          >
            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold">Recipient</span>
              <select
                value={recipientId}
                onChange={(e) => setRecipientId(e.target.value)}
                className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[14px]"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.email})
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold">Channel</span>
              <div className="grid grid-cols-3 gap-2">
                {(["email", "whatsapp", "both"] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannel(ch)}
                    className={`h-10 cursor-pointer rounded-[9px] border text-[13px] font-semibold capitalize ${
                      channel === ch
                        ? "border-burgundy bg-burgundy-tint text-burgundy"
                        : "border-neutral-border text-muted-sage hover:bg-soft-mist"
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold">Template</span>
              <select
                value={templateKey}
                onChange={(e) => applyTemplate(e.target.value)}
                className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[14px]"
              >
                {TEMPLATES.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold">Email subject</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold">Message body</span>
              <textarea
                rows={4}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="rounded-[9px] border border-neutral-border p-3 text-[14px]"
              />
            </label>

            {resultNote && (
              <p className="rounded-xl bg-pale-sage px-4 py-3 text-[13px] font-medium text-dark-forest">
                {resultNote}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={sending || !selectedMember}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[9px] bg-burgundy px-6 text-[13.5px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {sending ? "Sending..." : "Send Message"}
              </button>
            </div>
          </form>

          <div className="rounded-xl bg-pale-sage p-6 lg:col-span-5">
            <p className="text-[11.5px] font-semibold uppercase tracking-[1.4px] text-burgundy">
              PERSONALIZED PREVIEW
            </p>
            <p className="mt-2 text-[14px] font-semibold text-deep-charcoal">
              To: {selectedMember?.name || "Member"}
            </p>
            <div className="mt-4 rounded-xl bg-pure-white p-4 text-[14px] leading-relaxed text-deep-charcoal shadow-xs">
              {resolvedPreview}
            </div>
            <p className="mt-4 text-[12px] text-muted-sage">
              Emails dispatch live via your configured Gmail SMTP. WhatsApp
              messages queue until your Meta WhatsApp Cloud API token is added.
            </p>
          </div>
        </div>
      )}

      {tab === "logs" && (
        <div className="divide-y divide-neutral-border rounded-xl border border-neutral-border bg-pure-white">
          {logs.length === 0 ? (
            <p className="px-6 py-10 text-center text-[14px] text-muted-sage">
              No messages sent yet.
            </p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="p-4 text-[13.5px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-deep-charcoal">
                    {log.recipientLabel}
                  </p>
                  <span className="rounded-full bg-pale-sage px-2.5 py-0.5 text-[11px] font-semibold uppercase text-dark-forest">
                    {log.channel} · {log.status}
                  </span>
                </div>
                <p className="mt-1 text-muted-sage">{log.body}</p>
                <p className="mt-1 text-[11.5px] text-muted-sage">
                  Sent by {log.sentBy} ·{" "}
                  {new Date(log.createdAt).toLocaleString("en-GB")}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "templates" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TEMPLATES.map((t) => (
            <div
              key={t.key}
              className="flex flex-col justify-between rounded-xl border border-neutral-border bg-pure-white p-5"
            >
              <div>
                <h2 className="text-[15px] font-semibold text-deep-charcoal">
                  {t.label}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-sage">
                  {t.body}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  applyTemplate(t.key);
                  setTab("compose");
                }}
                className="mt-4 w-fit cursor-pointer text-[13px] font-semibold text-burgundy hover:underline"
              >
                Use template →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
