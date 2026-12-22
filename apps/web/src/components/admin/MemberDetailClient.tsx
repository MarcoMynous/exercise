"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Mail, MessageSquare, Plus, ShieldCheck, X } from "lucide-react";

export interface MemberDetailProps {
  member: {
    id: string;
    name: string;
    email: string;
    role: string;
    onboardingCompleted: boolean;
    createdAt: string;
  };
  profile: {
    fitnessGoal: string | null;
    trainingExperience: string | null;
    trainingLocation: string | null;
    trainingFrequency: string | null;
    whatsappNumber: string | null;
    whatsappOptIn: boolean;
    emailRemindersOptIn: boolean;
  } | null;
  entitlements: {
    id: string;
    type: string;
    status: string;
    source: string;
    createdAt: string;
  }[];
  enrolledPrograms: { id: string; title: string; enrolledAt: string }[];
  workoutsCompletedCount: number;
  checkIns: {
    id: string;
    weekNumber: number;
    weightKg: string | null;
    waistCm: string | null;
    notes: string | null;
    recordedAt: string;
  }[];
  messages: {
    id: string;
    channel: string;
    subject: string;
    body: string;
    status: string;
    createdAt: string;
  }[];
  notes: {
    id: string;
    authorName: string;
    note: string;
    createdAt: string;
  }[];
  lifetimeSpendNgn: number;
}

export function MemberDetailClient(props: MemberDetailProps) {
  const { member, profile } = props;
  const router = useRouter();
  const [tab, setTab] = useState<
    "overview" | "training" | "purchases" | "checkins" | "messages" | "notes"
  >("overview");
  const [noteInput, setNoteInput] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const [showGrantModal, setShowGrantModal] = useState(false);
  const [grantType, setGrantType] = useState<
    "personal_coaching" | "dream_body_program" | "cookbook_full"
  >("cookbook_full");
  const [grantReason, setGrantReason] = useState("");
  const [granting, setGranting] = useState(false);

  const [showMessageModal, setShowMessageModal] = useState(false);
  const [msgChannel, setMsgChannel] = useState<"email" | "whatsapp" | "both">("email");
  const [msgBody, setMsgBody] = useState(
    `Hi ${member.name.split(" ")[0] || "there"}! Just a friendly check-in from Dream Body. Log in to your dashboard whenever you're ready for your next session.`
  );
  const [sendingMsg, setSendingMsg] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    setSavingNote(true);
    try {
      const res = await fetch("/api/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_note",
          userId: member.id,
          note: noteInput,
        }),
      });
      if (res.ok) {
        setNoteInput("");
        router.refresh();
      }
    } finally {
      setSavingNote(false);
    }
  };

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    setGranting(true);
    try {
      const res = await fetch("/api/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "grant_access",
          userId: member.id,
          entitlementType: grantType,
          reason: grantReason,
        }),
      });
      if (res.ok) {
        setShowGrantModal(false);
        setGrantReason("");
        setToast("Complimentary access granted and logged in audit trail.");
        router.refresh();
      }
    } finally {
      setGranting(false);
    }
  };

  const handleRevoke = async (entitlementId: string) => {
    const res = await fetch("/api/admin/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "revoke_access",
        entitlementId,
        userId: member.id,
        reason: "Revoked from Admin Member Profile",
      }),
    });
    if (res.ok) {
      setToast("Entitlement revoked and recorded in audit trail.");
      router.refresh();
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingMsg(true);
    try {
      const res = await fetch("/api/admin/communications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientUserId: member.id,
          recipientEmail: member.email,
          recipientLabel: `${member.name} (${member.email})`,
          channel: msgChannel,
          subject: "A note from your Dream Body Coach",
          body: msgBody,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setShowMessageModal(false);
        setToast(data.note || "Message logged & dispatched.");
        router.refresh();
      }
    } finally {
      setSendingMsg(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/admin/members"
        className="inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-muted-sage hover:text-burgundy"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Members
      </Link>

      {toast && (
        <div className="flex items-center justify-between rounded-xl bg-pale-sage px-4 py-3 text-[13.5px] font-medium text-dark-forest">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[12.5px] font-semibold text-burgundy"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-border bg-pure-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-pale-sage text-[16px] font-semibold text-dark-forest">
            {member.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-[24px] font-semibold text-deep-charcoal">
              {member.name}
            </h1>
            <p className="text-[13.5px] text-muted-sage">{member.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setMsgChannel("whatsapp");
              setShowMessageModal(true);
            }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] border border-neutral-border px-3.5 text-[13px] font-semibold text-deep-charcoal hover:bg-soft-mist"
          >
            <MessageSquare className="h-3.5 w-3.5 text-dark-forest" />
            WhatsApp
          </button>
          <button
            type="button"
            onClick={() => {
              setMsgChannel("email");
              setShowMessageModal(true);
            }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] border border-neutral-border px-3.5 text-[13px] font-semibold text-deep-charcoal hover:bg-soft-mist"
          >
            <Mail className="h-3.5 w-3.5 text-burgundy" />
            Send email
          </button>
          <button
            type="button"
            onClick={() => setShowGrantModal(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            Grant access
          </button>
        </div>
      </section>

      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-neutral-border bg-pure-white p-4">
          <p className="text-[12px] font-semibold text-muted-sage">
            Lifetime spend
          </p>
          <p className="mt-1 text-[22px] font-semibold tabular-nums text-deep-charcoal">
            ₦{props.lifetimeSpendNgn.toLocaleString("en-NG")}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-border bg-pure-white p-4">
          <p className="text-[12px] font-semibold text-muted-sage">
            Workouts completed
          </p>
          <p className="mt-1 text-[22px] font-semibold tabular-nums text-deep-charcoal">
            {props.workoutsCompletedCount}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-border bg-pure-white p-4">
          <p className="text-[12px] font-semibold text-muted-sage">Check-ins</p>
          <p className="mt-1 text-[22px] font-semibold tabular-nums text-deep-charcoal">
            {props.checkIns.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 overflow-x-auto border-b border-neutral-border">
        {(
          [
            { id: "overview", label: "Overview" },
            { id: "training", label: "Training" },
            { id: "purchases", label: "Access & Purchases" },
            { id: "checkins", label: "Check-ins" },
            { id: "messages", label: "Messages" },
            { id: "notes", label: "Internal Notes" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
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

      {/* Tab Content */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-neutral-border bg-pure-white p-5">
            <h2 className="text-[15px] font-semibold text-deep-charcoal">
              Contact &amp; Consent
            </h2>
            <dl className="mt-4 space-y-2.5 text-[13.5px]">
              <div className="flex justify-between">
                <dt className="text-muted-sage">Email</dt>
                <dd className="font-medium text-deep-charcoal">{member.email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-sage">WhatsApp</dt>
                <dd className="font-medium text-deep-charcoal">
                  {profile?.whatsappNumber || "Not provided"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-sage">WhatsApp reminders</dt>
                <dd className="font-medium text-deep-charcoal">
                  {profile?.whatsappOptIn ? "Opted in" : "Not opted in"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-sage">Email reminders</dt>
                <dd className="font-medium text-deep-charcoal">
                  {profile?.emailRemindersOptIn ? "Enabled" : "Disabled"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-sage">Onboarding</dt>
                <dd className="font-medium text-dark-forest">
                  {member.onboardingCompleted ? "Completed" : "Pending"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-neutral-border bg-pure-white p-5">
            <h2 className="text-[15px] font-semibold text-deep-charcoal">
              Fitness Profile
            </h2>
            <dl className="mt-4 space-y-2.5 text-[13.5px]">
              <div className="flex justify-between">
                <dt className="text-muted-sage">Primary goal</dt>
                <dd className="font-medium text-deep-charcoal">
                  {profile?.fitnessGoal || "Not set"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-sage">Experience</dt>
                <dd className="capitalize font-medium text-deep-charcoal">
                  {profile?.trainingExperience || "Not set"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-sage">Location</dt>
                <dd className="capitalize font-medium text-deep-charcoal">
                  {profile?.trainingLocation || "Not set"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-sage">Planned days/week</dt>
                <dd className="font-medium text-deep-charcoal">
                  {profile?.trainingFrequency?.replace("_", " ") || "Not set"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {tab === "training" && (
        <div className="rounded-xl border border-neutral-border bg-pure-white p-5">
          <h2 className="text-[15px] font-semibold text-deep-charcoal">
            Enrolled Training Programs
          </h2>
          {props.enrolledPrograms.length === 0 ? (
            <p className="mt-3 text-[13.5px] text-muted-sage">
              This member has not enrolled in a training program yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-neutral-border">
              {props.enrolledPrograms.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-3 text-[14px]"
                >
                  <span className="font-semibold text-deep-charcoal">
                    {p.title}
                  </span>
                  <span className="text-[12.5px] text-muted-sage">
                    Enrolled{" "}
                    {new Date(p.enrolledAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "purchases" && (
        <div className="rounded-xl border border-neutral-border bg-pure-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-deep-charcoal">
              Entitlements &amp; Access
            </h2>
            <button
              type="button"
              onClick={() => setShowGrantModal(true)}
              className="text-[13px] font-semibold text-burgundy hover:underline"
            >
              + Grant complimentary access
            </button>
          </div>
          {props.entitlements.length === 0 ? (
            <p className="mt-3 text-[13.5px] text-muted-sage">
              No paid or complimentary entitlements recorded yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-neutral-border">
              {props.entitlements.map((ent) => (
                <div
                  key={ent.id}
                  className="flex items-center justify-between gap-4 py-3 text-[13.5px]"
                >
                  <div>
                    <p className="font-semibold capitalize text-deep-charcoal">
                      {ent.type.replace(/_/g, " ")}
                    </p>
                    <p className="text-[12px] text-muted-sage">
                      Source: {ent.source} · Status: {ent.status}
                    </p>
                  </div>
                  {ent.status === "active" && (
                    <button
                      type="button"
                      onClick={() => handleRevoke(ent.id)}
                      className="cursor-pointer text-[12.5px] font-semibold text-danger hover:underline"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "checkins" && (
        <div className="rounded-xl border border-neutral-border bg-pure-white p-5">
          <h2 className="text-[15px] font-semibold text-deep-charcoal">
            Check-in &amp; Measurement History
          </h2>
          {props.checkIns.length === 0 ? (
            <p className="mt-3 text-[13.5px] text-muted-sage">
              No check-ins submitted yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-neutral-border">
              {props.checkIns.map((c) => (
                <div key={c.id} className="py-3.5 text-[13.5px]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-deep-charcoal">
                      Week {c.weekNumber}
                    </span>
                    <span className="text-[12px] text-muted-sage">
                      {new Date(c.recordedAt).toLocaleDateString("en-GB")}
                    </span>
                  </div>
                  {c.notes && (
                    <p className="mt-1 text-muted-sage">{c.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "messages" && (
        <div className="rounded-xl border border-neutral-border bg-pure-white p-5">
          <h2 className="text-[15px] font-semibold text-deep-charcoal">
            Communication History
          </h2>
          {props.messages.length === 0 ? (
            <p className="mt-3 text-[13.5px] text-muted-sage">
              No messages sent to this member yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-neutral-border">
              {props.messages.map((m) => (
                <div key={m.id} className="py-3 text-[13.5px]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold uppercase text-burgundy text-[11.5px]">
                      {m.channel} · {m.status}
                    </span>
                    <span className="text-[12px] text-muted-sage">
                      {new Date(m.createdAt).toLocaleDateString("en-GB")}
                    </span>
                  </div>
                  <p className="mt-1 text-deep-charcoal">{m.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "notes" && (
        <div className="flex flex-col gap-4 rounded-xl border border-neutral-border bg-pure-white p-5">
          <h2 className="text-[15px] font-semibold text-deep-charcoal">
            Private Internal Coaching Notes
          </h2>
          <form onSubmit={handleAddNote} className="flex flex-col gap-3">
            <textarea
              rows={3}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Add private coaching context (never visible to the member)..."
              className="rounded-[10px] border border-neutral-border p-3 text-[14px] focus:border-burgundy focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingNote}
                className="h-10 cursor-pointer rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
              >
                {savingNote ? "Saving..." : "Save Note"}
              </button>
            </div>
          </form>

          <div className="divide-y divide-neutral-border">
            {props.notes.map((n) => (
              <div key={n.id} className="py-3 text-[13.5px]">
                <p className="text-deep-charcoal">{n.note}</p>
                <p className="mt-1 text-[11.5px] text-muted-sage">
                  {n.authorName} ·{" "}
                  {new Date(n.createdAt).toLocaleDateString("en-GB")}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grant Access Modal */}
      {showGrantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl bg-pure-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h2 className="text-[18px] font-semibold text-deep-charcoal">
                Grant complimentary access
              </h2>
              <button
                type="button"
                onClick={() => setShowGrantModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleGrant} className="mt-4 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold">Product access</span>
                <select
                  value={grantType}
                  onChange={(e) =>
                    setGrantType(
                      e.target.value as
                        | "personal_coaching"
                        | "dream_body_program"
                        | "cookbook_full"
                    )
                  }
                  className="h-10 rounded-[9px] border border-neutral-border bg-pure-white px-3 text-[14px]"
                >
                  <option value="cookbook_full">The Complete Cookbook</option>
                  <option value="dream_body_program">Dream Body Program</option>
                  <option value="personal_coaching">Personal Coaching</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold">
                  Reason (recorded in audit log)
                </span>
                <input
                  type="text"
                  required
                  value={grantReason}
                  onChange={(e) => setGrantReason(e.target.value)}
                  placeholder="e.g. Bank transfer verified / VIP gift"
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px]"
                />
              </label>
              <div className="flex items-center gap-2 text-[12px] text-muted-sage">
                <ShieldCheck className="h-4 w-4 text-dark-forest" />
                Recorded as an audited complimentary entitlement (separate from Paystack).
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowGrantModal(false)}
                  className="h-10 rounded-[9px] border border-neutral-border px-4 text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={granting}
                  className="h-10 rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white"
                >
                  {granting ? "Granting..." : "Confirm Grant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contextual Send Message Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl bg-pure-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h2 className="text-[18px] font-semibold text-deep-charcoal">
                Send message to {member.name}
              </h2>
              <button
                type="button"
                onClick={() => setShowMessageModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSendMessage} className="mt-4 flex flex-col gap-4">
              <div className="flex gap-2">
                {(["email", "whatsapp", "both"] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setMsgChannel(ch)}
                    className={`h-9 flex-1 cursor-pointer rounded-[9px] border text-[13px] font-semibold capitalize ${
                      msgChannel === ch
                        ? "border-burgundy bg-burgundy-tint text-burgundy"
                        : "border-neutral-border text-muted-sage"
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
              <textarea
                rows={4}
                required
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                className="rounded-[10px] border border-neutral-border p-3 text-[14px] focus:border-burgundy focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowMessageModal(false)}
                  className="h-10 rounded-[9px] border border-neutral-border px-4 text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingMsg}
                  className="h-10 rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white"
                >
                  {sendingMsg ? "Sending..." : "Send Message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
