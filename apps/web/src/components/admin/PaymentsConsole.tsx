"use client";

import { useMemo, useState } from "react";
import { Download, Search, ShieldCheck } from "lucide-react";

export interface PaymentRowDTO {
  id: string;
  customerName: string;
  customerEmail: string;
  productType: string;
  productName: string;
  amountNgn: number;
  feeNgn: number;
  status: string;
  providerRef: string;
  createdAt: string;
}

function formatNgn(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

export function PaymentsConsole({ rows }: { rows: PaymentRowDTO[] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const successful = rows.filter((r) => r.status === "successful");
  const grossNgn = successful.reduce((sum, r) => sum + r.amountNgn, 0);
  const feesNgn = successful.reduce((sum, r) => sum + r.feeNgn, 0);
  const netNgn = Math.max(0, grossNgn - feesNgn);

  const byProduct = [
    {
      label: "Personal Coaching",
      amount: successful
        .filter((r) => r.productType === "personal_coaching")
        .reduce((s, r) => s + r.amountNgn, 0),
    },
    {
      label: "Dream Body Programs",
      amount: successful
        .filter((r) => r.productType === "dream_body_program")
        .reduce((s, r) => s + r.amountNgn, 0),
    },
    {
      label: "Full Cookbook",
      amount: successful
        .filter((r) => r.productType === "cookbook_full")
        .reduce((s, r) => s + r.amountNgn, 0),
    },
    {
      label: "Individual Recipes",
      amount: successful
        .filter((r) => r.productType === "single_recipe")
        .reduce((s, r) => s + r.amountNgn, 0),
    },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (
        q &&
        !r.customerName.toLowerCase().includes(q) &&
        !r.customerEmail.toLowerCase().includes(q) &&
        !r.productName.toLowerCase().includes(q) &&
        !r.providerRef.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [rows, query, statusFilter]);

  const exportCsv = () => {
    const header = "Customer,Email,Product,Amount (NGN),Fee (NGN),Status,Reference,Date\n";
    const csv = filtered
      .map(
        (r) =>
          `"${r.customerName}","${r.customerEmail}","${r.productName}",${r.amountNgn},${r.feeNgn},"${r.status}","${r.providerRef}","${r.createdAt}"`
      )
      .join("\n");
    const blob = new Blob([header + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dream-body-payments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
            Payments
          </h1>
          <p className="mt-0.5 text-[14px] text-muted-sage">
            Monitor verified Paystack revenue, settlements, and product sales.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] border border-neutral-border bg-pure-white px-4 text-[13px] font-semibold text-deep-charcoal hover:bg-soft-mist"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {/* Net Revenue Banner + Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl bg-pale-sage p-6 lg:col-span-5">
          <p className="text-[12px] font-semibold uppercase tracking-[1.3px] text-dark-forest">
            NET REVENUE AFTER FEES
          </p>
          <p className="mt-2 text-[34px] font-semibold tabular-nums text-deep-charcoal">
            {formatNgn(netNgn)}
          </p>
          <p className="mt-1 text-[13px] text-muted-sage tabular-nums">
            Gross: {formatNgn(grossNgn)} · Provider fees: {formatNgn(feesNgn)}
          </p>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-pure-white/80 p-3 text-[12px] text-deep-charcoal">
            <ShieldCheck className="h-4 w-4 shrink-0 text-dark-forest" />
            Paystack webhook verification is authoritative. Complimentary grants
            are managed separately under Members.
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-7">
          {byProduct.map((p) => (
            <div
              key={p.label}
              className="rounded-xl border border-neutral-border bg-pure-white p-4"
            >
              <p className="text-[12.5px] font-medium text-muted-sage">
                {p.label}
              </p>
              <p className="mt-2 text-[22px] font-semibold tabular-nums text-deep-charcoal">
                {formatNgn(p.amount)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-sage" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer, product or Paystack ref..."
            className="h-10 w-full rounded-[9px] border border-neutral-border bg-soft-mist pl-9 pr-3 text-[13.5px] focus:border-burgundy focus:bg-pure-white focus:outline-none"
          />
        </div>
        <div className="flex gap-1.5">
          {["all", "successful", "pending", "failed", "refunded"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`h-9 cursor-pointer rounded-full px-3.5 text-[12.5px] font-semibold capitalize ${
                statusFilter === s
                  ? "bg-burgundy text-pure-white"
                  : "bg-soft-mist text-muted-sage hover:text-deep-charcoal"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-xl border border-neutral-border bg-pure-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-neutral-border bg-soft-mist/70 text-[11.5px] font-semibold uppercase tracking-[1px] text-muted-sage">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-border">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-muted-sage"
                  >
                    No Paystack transactions recorded yet. Once your Paystack
                    secret &amp; webhook keys are connected, verified purchases
                    stream here automatically.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-soft-mist/40">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-deep-charcoal">
                        {row.customerName}
                      </p>
                      <p className="text-[12px] text-muted-sage">
                        {row.customerEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-deep-charcoal">
                      {row.productName}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12px] text-muted-sage">
                      {row.providerRef}
                    </td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums text-deep-charcoal">
                      {formatNgn(row.amountNgn)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold capitalize ${
                          row.status === "successful"
                            ? "bg-pale-sage text-dark-forest"
                            : row.status === "pending"
                              ? "bg-warning-soft text-warning"
                              : "bg-danger-soft text-danger"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
