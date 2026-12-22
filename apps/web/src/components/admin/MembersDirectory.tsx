"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Download, Plus, Search, X } from "lucide-react";

export interface MemberRowDTO {
  id: string;
  name: string;
  email: string;
  role: string;
  whatsappNumber: string | null;
  onboardingCompleted: boolean;
  accessSummary: string;
  totalPaidNgn: number;
  status: "Active" | "Preview" | "Admin";
  createdAt: string;
}

export function MembersDirectory({ members }: { members: MemberRowDTO[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<
    "all" | "coaching" | "dream_body" | "cookbook" | "preview"
  >("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      const accessLower = m.accessSummary.toLowerCase();
      if (filter === "coaching" && !accessLower.includes("coaching")) return false;
      if (filter === "dream_body" && !accessLower.includes("dream body") && !accessLower.includes("reset") && !accessLower.includes("sculpt")) return false;
      if (filter === "cookbook" && !accessLower.includes("cookbook")) return false;
      if (filter === "preview" && m.status !== "Preview") return false;
      if (
        q &&
        !m.name.toLowerCase().includes(q) &&
        !m.email.toLowerCase().includes(q) &&
        !(m.whatsappNumber || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [members, query, filter]);

  const exportCsv = () => {
    const header = "Name,Email,WhatsApp,Access,Total Paid (NGN),Status,Joined\n";
    const rows = filtered
      .map(
        (m) =>
          `"${m.name.replace(/"/g, '""')}","${m.email}","${m.whatsappNumber || ""}","${m.accessSummary}",${m.totalPaidNgn},"${m.status}","${m.createdAt}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dream-body-members.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_member",
          name: newName,
          email: newEmail,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Could not add member.");
      }
      setNewName("");
      setNewEmail("");
      setShowAddModal(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add member.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
            Members
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-sage">
            Manage your growing community, entitlements, and coaching clients.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] border border-neutral-border bg-pure-white px-3.5 text-[13px] font-semibold text-deep-charcoal hover:bg-soft-mist"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] bg-burgundy px-4 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover"
          >
            <Plus className="h-4 w-4" />
            Add member
          </button>
        </div>
      </div>

      {/* Search + Filter Pills */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-sage" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email or WhatsApp..."
            className="h-10 w-full rounded-[9px] border border-neutral-border bg-soft-mist pl-9 pr-3 text-[13.5px] text-deep-charcoal placeholder:text-muted-sage focus:border-burgundy focus:bg-pure-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(
            [
              { id: "all", label: "All members" },
              { id: "coaching", label: "Coaching" },
              { id: "dream_body", label: "Dream Body" },
              { id: "cookbook", label: "Cookbook" },
              { id: "preview", label: "Preview" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`h-9 shrink-0 cursor-pointer rounded-full px-3.5 text-[12.5px] font-semibold transition-colors ${
                filter === tab.id
                  ? "bg-burgundy text-pure-white"
                  : "bg-soft-mist text-muted-sage hover:text-deep-charcoal"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Members Table */}
      <div className="overflow-hidden rounded-xl border border-neutral-border bg-pure-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-neutral-border bg-soft-mist/70 text-[11.5px] font-semibold uppercase tracking-[1px] text-muted-sage">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Purchased / Enrolled Access</th>
                <th className="px-4 py-3">Total paid</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-border">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-muted-sage"
                  >
                    No members match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr
                    key={m.id}
                    className="transition-colors hover:bg-soft-mist/40"
                  >
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/admin/members/${m.id}`}
                        className="font-semibold text-deep-charcoal hover:text-burgundy"
                      >
                        {m.name || "Member"}
                      </Link>
                      <p className="text-[12px] text-muted-sage">{m.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-deep-charcoal">
                      {m.accessSummary}
                    </td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums text-deep-charcoal">
                      ₦{m.totalPaidNgn.toLocaleString("en-NG")}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                          m.status === "Active"
                            ? "bg-pale-sage text-dark-forest"
                            : m.status === "Admin"
                              ? "bg-burgundy-tint text-burgundy"
                              : "bg-soft-mist text-muted-sage"
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/admin/members/${m.id}`}
                        className="text-[13px] font-semibold text-burgundy hover:underline"
                      >
                        Open profile →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-pure-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h2 className="text-[18px] font-semibold text-deep-charcoal">
                Add member
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-sage hover:bg-soft-mist"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddMember} className="mt-4 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-deep-charcoal">
                  Full name
                </span>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px] focus:border-burgundy focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-deep-charcoal">
                  Email address
                </span>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="h-10 rounded-[9px] border border-neutral-border px-3 text-[14px] focus:border-burgundy focus:outline-none"
                />
              </label>
              {error && (
                <p className="text-[13px] font-medium text-danger">{error}</p>
              )}
              <div className="mt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="h-10 rounded-[9px] border border-neutral-border px-4 text-[13px] font-semibold text-deep-charcoal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-[9px] bg-burgundy px-5 text-[13px] font-semibold text-pure-white hover:bg-burgundy-hover disabled:opacity-60"
                >
                  {saving ? "Adding..." : "Create Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
