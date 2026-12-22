"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  ChevronRight,
  CreditCard,
  FileText,
  HelpCircle,
  LogOut,
  Shield,
  SlidersHorizontal,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

export interface ProfileEntitlement {
  id: string;
  type: string;
  status: string;
  startsAt: string;
  expiresAt: string | null;
}

export interface ProfileSettingsViewProps {
  initialUser: {
    name: string;
    email: string;
    role: string;
  };
  initialProfile: {
    fitnessGoal: string;
    trainingExperience: string;
    trainingLocation: string;
    trainingFrequency: string;
  };
  entitlements: ProfileEntitlement[];
}

const GOAL_OPTIONS = [
  "Lose body fat",
  "Build and shape my body",
  "Get stronger",
  "Improve my fitness",
  "Stay consistent",
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatEntitlementTitle(type: string) {
  switch (type) {
    case "personal_coaching":
      return "Personal Coaching";
    case "dream_body_program":
      return "Dream Body Program";
    case "cookbook_full":
      return "The Complete Cookbook";
    case "single_recipe":
      return "Unlocked Recipe";
    default:
      return type.replace(/_/g, " ");
  }
}

export function ProfileSettingsView({
  initialUser,
  initialProfile,
  entitlements,
}: ProfileSettingsViewProps) {
  const router = useRouter();

  const [name, setName] = useState(initialUser.name);
  const [fitnessGoal, setFitnessGoal] = useState(initialProfile.fitnessGoal);
  const [trainingExperience, setTrainingExperience] = useState(
    initialProfile.trainingExperience
  );
  const [trainingLocation, setTrainingLocation] = useState(
    initialProfile.trainingLocation
  );
  const [trainingFrequency, setTrainingFrequency] = useState(
    initialProfile.trainingFrequency
  );

  const [activeSheet, setActiveSheet] = useState<
    null | "profile" | "preferences" | "notifications" | "purchases" | "privacy" | "delete" | "signout"
  >(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const [notifyCheckIn, setNotifyCheckIn] = useState(true);
  const [notifyWorkouts, setNotifyWorkouts] = useState(true);
  const [notifyRecipes, setNotifyRecipes] = useState(false);

  const [signingOut, setSigningOut] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError("");
    setSaveMessage("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          fitnessGoal,
          trainingExperience,
          trainingLocation,
          trainingFrequency,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not update profile.");
      }
      setSaveMessage("Changes saved.");
      router.refresh();
      window.setTimeout(() => {
        setActiveSheet(null);
        setSaveMessage("");
      }, 700);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Could not save changes."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
          PROFILE &amp; SETTINGS
        </span>
        <h1 className="font-serif text-[32px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
          Profile
        </h1>
      </div>

      {/* Personal Identity Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-neutral-border bg-pure-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pale-sage text-[17px] font-semibold text-deep-charcoal">
            {getInitials(name)}
          </div>
          <div>
            <h2 className="font-serif text-[26px] font-medium leading-tight text-deep-charcoal">
              {name || "Member"}
            </h2>
            <p className="text-[14px] text-muted-sage">{initialUser.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveSheet("profile")}
          className="inline-flex h-10 items-center rounded-[10px] border border-neutral-border bg-pure-white px-4 text-[13.5px] font-semibold text-deep-charcoal transition-colors hover:bg-soft-mist"
        >
          Edit Profile
        </button>
      </section>

      {/* Pale Sage — Your Access */}
      <section
        aria-labelledby="your-access-heading"
        className="rounded-[16px] bg-pale-sage p-6"
      >
        <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-burgundy">
          YOUR ACCESS
        </span>
        <h2
          id="your-access-heading"
          className="mt-1 font-serif text-[24px] font-medium text-deep-charcoal"
        >
          Active memberships &amp; unlocks
        </h2>

        {entitlements.length === 0 ? (
          <div className="mt-4 rounded-[12px] bg-pure-white/80 p-4 text-[14px] text-deep-charcoal">
            <p className="font-semibold">Member Preview Access</p>
            <p className="mt-1 text-[13.5px] text-muted-sage">
              You currently have access to free preview recipes. Explore
              Personal Coaching, Dream Body cohorts, or the Full Cookbook
              anytime.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {entitlements.map((ent) => (
              <div
                key={ent.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-pure-white p-4"
              >
                <div>
                  <p className="text-[15px] font-semibold text-deep-charcoal">
                    {formatEntitlementTitle(ent.type)}
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    {ent.type === "cookbook_full" || ent.type === "single_recipe"
                      ? "One-time purchase · Permanent access"
                      : ent.expiresAt
                        ? `Active until ${new Date(ent.expiresAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}`
                        : "Active access"}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-pale-sage px-3 py-1 text-[12px] font-semibold capitalize text-dark-forest">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {ent.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Apple Settings Grouped Sections */}
      <div className="flex flex-col gap-6">
        {/* Account Group */}
        <section>
          <p className="mb-2 px-1 text-[12px] font-semibold uppercase tracking-[1.4px] text-muted-sage">
            Account
          </p>
          <div className="divide-y divide-neutral-border overflow-hidden rounded-[14px] border border-neutral-border bg-pure-white">
            <button
              type="button"
              onClick={() => setActiveSheet("profile")}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-soft-mist/60"
            >
              <div className="flex items-center gap-3.5">
                <UserIcon className="h-4 w-4 text-muted-sage" aria-hidden="true" />
                <div>
                  <p className="text-[14.5px] font-semibold text-deep-charcoal">
                    Personal information
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    {name || "Member"} &middot; {initialUser.email}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-sage" />
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet("preferences")}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-soft-mist/60"
            >
              <div className="flex items-center gap-3.5">
                <SlidersHorizontal
                  className="h-4 w-4 text-muted-sage"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[14.5px] font-semibold text-deep-charcoal">
                    Fitness goals &amp; training preferences
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    {fitnessGoal || "Goal not set"}
                    {trainingFrequency
                      ? ` · ${trainingFrequency.replace("_", " ")}/week`
                      : ""}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-sage" />
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet("notifications")}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-soft-mist/60"
            >
              <div className="flex items-center gap-3.5">
                <Bell className="h-4 w-4 text-muted-sage" aria-hidden="true" />
                <div>
                  <p className="text-[14.5px] font-semibold text-deep-charcoal">
                    Notification preferences
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    Check-in reminders and workout updates
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-sage" />
            </button>
          </div>
        </section>

        {/* Purchases Group */}
        <section>
          <p className="mb-2 px-1 text-[12px] font-semibold uppercase tracking-[1.4px] text-muted-sage">
            Purchases
          </p>
          <div className="divide-y divide-neutral-border overflow-hidden rounded-[14px] border border-neutral-border bg-pure-white">
            <button
              type="button"
              onClick={() => setActiveSheet("purchases")}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-soft-mist/60"
            >
              <div className="flex items-center gap-3.5">
                <CreditCard
                  className="h-4 w-4 text-muted-sage"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[14.5px] font-semibold text-deep-charcoal">
                    My purchases &amp; payment history
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    Paystack receipts and unlocked items in NGN (₦)
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-sage" />
            </button>
          </div>
        </section>

        {/* Support & Privacy Group */}
        <section>
          <p className="mb-2 px-1 text-[12px] font-semibold uppercase tracking-[1.4px] text-muted-sage">
            Support &amp; Privacy
          </p>
          <div className="divide-y divide-neutral-border overflow-hidden rounded-[14px] border border-neutral-border bg-pure-white">
            <a
              href="mailto:ulonnamugochukwu@gmail.com?subject=Dream%20Body%20Member%20Support"
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-soft-mist/60"
            >
              <div className="flex items-center gap-3.5">
                <HelpCircle
                  className="h-4 w-4 text-muted-sage"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[14.5px] font-semibold text-deep-charcoal">
                    Help &amp; support
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    Reach our team directly via email
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-sage" />
            </a>

            <button
              type="button"
              onClick={() => setActiveSheet("privacy")}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-soft-mist/60"
            >
              <div className="flex items-center gap-3.5">
                <Shield className="h-4 w-4 text-muted-sage" aria-hidden="true" />
                <div>
                  <p className="text-[14.5px] font-semibold text-deep-charcoal">
                    Privacy &amp; personal data
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    How your check-ins and photos are protected
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-sage" />
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet("privacy")}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-soft-mist/60"
            >
              <div className="flex items-center gap-3.5">
                <FileText
                  className="h-4 w-4 text-muted-sage"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[14.5px] font-semibold text-deep-charcoal">
                    Terms &amp; refund policy
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    Clear terms for coaching, cohorts, and cookbook unlocks
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-sage" />
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet("delete")}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-danger-soft/40"
            >
              <div className="flex items-center gap-3.5">
                <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
                <div>
                  <p className="text-[14.5px] font-semibold text-danger">
                    Request account deletion
                  </p>
                  <p className="text-[12.5px] text-muted-sage">
                    Permanently remove your profile and progress data
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-sage" />
            </button>
          </div>
        </section>

        {/* Restrained Burgundy Sign Out */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setActiveSheet("signout")}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] border border-burgundy/30 bg-pure-white text-[14px] font-semibold text-burgundy transition-colors hover:bg-burgundy-tint"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Modals / Sheets */}
      {activeSheet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-[16px] bg-pure-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3.5">
              <h2 className="font-serif text-[24px] font-medium text-deep-charcoal">
                {activeSheet === "profile" && "Edit Personal Info"}
                {activeSheet === "preferences" && "Training Preferences"}
                {activeSheet === "notifications" && "Notification Preferences"}
                {activeSheet === "purchases" && "Payment History"}
                {activeSheet === "privacy" && "Privacy & Terms"}
                {activeSheet === "delete" && "Request Account Deletion"}
                {activeSheet === "signout" && "Sign out of Dream Body?"}
              </h2>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted-sage hover:bg-soft-mist hover:text-deep-charcoal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {(activeSheet === "profile" || activeSheet === "preferences") && (
              <form onSubmit={handleSaveProfile} className="mt-5 flex flex-col gap-4">
                {activeSheet === "profile" && (
                  <>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[13px] font-semibold text-deep-charcoal">
                        Full name
                      </span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-11 rounded-[10px] border border-neutral-border px-3.5 text-[14.5px] text-deep-charcoal focus:border-burgundy focus:outline-none"
                      />
                    </label>
                    <div className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-deep-charcoal">
                        Sign-in email
                      </span>
                      <p className="rounded-[10px] bg-soft-mist px-3.5 py-2.5 text-[14px] text-muted-sage">
                        {initialUser.email}
                      </p>
                    </div>
                  </>
                )}

                {activeSheet === "preferences" && (
                  <>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[13px] font-semibold text-deep-charcoal">
                        Primary fitness goal
                      </span>
                      <select
                        value={fitnessGoal}
                        onChange={(e) => setFitnessGoal(e.target.value)}
                        className="h-11 rounded-[10px] border border-neutral-border bg-pure-white px-3.5 text-[14.5px] text-deep-charcoal focus:border-burgundy focus:outline-none"
                      >
                        <option value="">Select a goal</option>
                        {GOAL_OPTIONS.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <label className="flex flex-col gap-1.5">
                        <span className="text-[13px] font-semibold text-deep-charcoal">
                          Experience
                        </span>
                        <select
                          value={trainingExperience}
                          onChange={(e) => setTrainingExperience(e.target.value)}
                          className="h-11 rounded-[10px] border border-neutral-border bg-pure-white px-3 text-[14px] text-deep-charcoal focus:border-burgundy focus:outline-none"
                        >
                          <option value="">Not set</option>
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="experienced">Experienced</option>
                        </select>
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-[13px] font-semibold text-deep-charcoal">
                          Location
                        </span>
                        <select
                          value={trainingLocation}
                          onChange={(e) => setTrainingLocation(e.target.value)}
                          className="h-11 rounded-[10px] border border-neutral-border bg-pure-white px-3 text-[14px] text-deep-charcoal focus:border-burgundy focus:outline-none"
                        >
                          <option value="">Not set</option>
                          <option value="gym">At the gym</option>
                          <option value="home">At home</option>
                          <option value="both">Both</option>
                        </select>
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-[13px] font-semibold text-deep-charcoal">
                          Weekly days
                        </span>
                        <select
                          value={trainingFrequency}
                          onChange={(e) => setTrainingFrequency(e.target.value)}
                          className="h-11 rounded-[10px] border border-neutral-border bg-pure-white px-3 text-[14px] text-deep-charcoal focus:border-burgundy focus:outline-none"
                        >
                          <option value="">Not set</option>
                          <option value="2_days">2 days</option>
                          <option value="3_days">3 days</option>
                          <option value="4_days">4 days</option>
                          <option value="5_plus">5+ days</option>
                        </select>
                      </label>
                    </div>
                  </>
                )}

                {saveError && (
                  <p className="text-[13px] font-medium text-danger">
                    {saveError}
                  </p>
                )}
                {saveMessage && (
                  <p className="text-[13px] font-medium text-dark-forest">
                    {saveMessage}
                  </p>
                )}

                <div className="mt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    className="h-11 rounded-[10px] border border-neutral-border px-5 text-[14px] font-semibold text-deep-charcoal hover:bg-soft-mist"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="h-11 rounded-[10px] bg-burgundy px-6 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            )}

            {activeSheet === "notifications" && (
              <div className="mt-5 flex flex-col gap-4">
                {(
                  [
                    {
                      label: "Weekly check-in reminders",
                      desc: "Gentle Sunday prompt to log your reflection.",
                      checked: notifyCheckIn,
                      toggle: () => setNotifyCheckIn((v) => !v),
                    },
                    {
                      label: "Workout schedule reminders",
                      desc: "Nudge when your next training session is ready.",
                      checked: notifyWorkouts,
                      toggle: () => setNotifyWorkouts((v) => !v),
                    },
                    {
                      label: "New cookbook releases",
                      desc: "Hear when fresh seasonal recipes are added.",
                      checked: notifyRecipes,
                      toggle: () => setNotifyRecipes((v) => !v),
                    },
                  ] as const
                ).map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 py-1"
                  >
                    <div>
                      <p className="text-[14.5px] font-semibold text-deep-charcoal">
                        {item.label}
                      </p>
                      <p className="text-[12.5px] text-muted-sage">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.checked}
                      onClick={item.toggle}
                      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                        item.checked ? "bg-burgundy" : "bg-neutral-border"
                      }`}
                    >
                      <span
                        className={`block h-5 w-5 rounded-full bg-pure-white shadow-xs transition-transform ${
                          item.checked ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeSheet === "purchases" && (
              <div className="mt-5 flex flex-col gap-4">
                {entitlements.length === 0 ? (
                  <p className="rounded-[12px] bg-soft-mist p-4 text-[14px] text-muted-sage">
                    No Paystack transactions recorded on this account yet. Any
                    Coaching, Dream Body cohort, or Cookbook purchases will
                    appear here with NGN (₦) receipts.
                  </p>
                ) : (
                  <div className="divide-y divide-neutral-border rounded-[12px] border border-neutral-border">
                    {entitlements.map((ent) => (
                      <div
                        key={ent.id}
                        className="flex items-center justify-between gap-3 p-4 text-[14px]"
                      >
                        <div>
                          <p className="font-semibold text-deep-charcoal">
                            {formatEntitlementTitle(ent.type)}
                          </p>
                          <p className="text-[12px] text-muted-sage">
                            {new Date(ent.startsAt).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        <span className="rounded-full bg-pale-sage px-2.5 py-0.5 text-[12px] font-semibold capitalize text-dark-forest">
                          {ent.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeSheet === "privacy" && (
              <div className="mt-5 flex flex-col gap-3 text-[14px] leading-relaxed text-muted-sage">
                <p>
                  <strong className="text-deep-charcoal">Private by default:</strong>{" "}
                  Your measurements, check-in notes, and progress photos are
                  stored privately for your personal journey and never shared
                  publicly.
                </p>
                <p>
                  <strong className="text-deep-charcoal">Clear access terms:</strong>{" "}
                  The Complete Cookbook and individual recipes are one-time
                  purchases with permanent access. Training cohorts and Personal
                  Coaching run for their stated duration.
                </p>
              </div>
            )}

            {activeSheet === "delete" && (
              <div className="mt-5 flex flex-col gap-4">
                <p className="text-[14px] leading-relaxed text-muted-sage">
                  To permanently delete your account, progress history, and
                  photos, email our support team from{" "}
                  <strong className="text-deep-charcoal">
                    {initialUser.email}
                  </strong>{" "}
                  and we will process your request within 48 hours.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    className="h-11 rounded-[10px] border border-neutral-border px-5 text-[14px] font-semibold text-deep-charcoal hover:bg-soft-mist"
                  >
                    Close
                  </button>
                  <a
                    href={`mailto:ulonnamugochukwu@gmail.com?subject=Account%20Deletion%20Request&body=Please%20delete%20the%20Dream%20Body%20account%20for%20${encodeURIComponent(
                      initialUser.email
                    )}`}
                    className="inline-flex h-11 items-center rounded-[10px] bg-danger px-5 text-[14px] font-semibold text-pure-white hover:opacity-90"
                  >
                    Send Deletion Request
                  </a>
                </div>
              </div>
            )}

            {activeSheet === "signout" && (
              <div className="mt-5 flex flex-col gap-5">
                <p className="text-[14.5px] text-muted-sage">
                  You can sign back in anytime with a magic link sent to{" "}
                  <strong className="text-deep-charcoal">
                    {initialUser.email}
                  </strong>
                  .
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    className="h-11 rounded-[10px] border border-neutral-border px-5 text-[14px] font-semibold text-deep-charcoal hover:bg-soft-mist"
                  >
                    Stay Signed In
                  </button>
                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={handleSignOut}
                    className="h-11 rounded-[10px] bg-burgundy px-6 text-[14px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
                  >
                    {signingOut ? "Signing out..." : "Sign Out"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
