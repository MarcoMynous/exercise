"use client";

import { useState, type FormEvent } from "react";
import { Lock, Mail, X } from "lucide-react";
import { formatNgn, type CheckoutSelection } from "@/lib/landing-data";

interface CheckoutSheetProps {
  selection: CheckoutSelection | null;
  onClose: () => void;
}

export function CheckoutSheet({ selection, onClose }: CheckoutSheetProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!selection) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    // Phase 1 wires this directly to POST /api/paystack/initialize
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setEmail("");
    setName("");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-sheet-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
    >
      <div className="w-full max-w-[460px] rounded-t-xl border border-sand/60 bg-cream p-6 shadow-2xl sm:rounded-xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
              Secure Checkout
            </p>
            <h3
              id="checkout-sheet-title"
              className="mt-1 font-serif text-[28px] font-medium leading-tight text-ink"
            >
              {selection.title}
            </h3>
            <p className="mt-1 text-[13.5px] text-ink-secondary">
              {selection.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-sand/60 text-ink-secondary hover:border-burgundy hover:text-burgundy"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 rounded-lg border border-olive/30 bg-olive-soft/70 p-5 text-center">
            <Mail className="mx-auto h-6 w-6 text-olive" />
            <p className="mt-3 font-serif text-[24px] font-medium text-ink">
              Ready for Paystack Checkout
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-ink/80">
              In Phase 1, submitting redirects{" "}
              <span className="font-semibold text-ink">{email}</span> directly
              to Paystack and emails a passwordless magic sign-in link upon
              verification.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-md bg-burgundy text-[14px] font-medium text-cream hover:bg-burgundy-hover"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="flex items-center justify-between rounded-md bg-light-sand/80 px-4 py-3 text-[14px]">
              <span className="text-ink-secondary">Amount</span>
              <span className="font-semibold tabular-nums text-burgundy">
                {selection.priceNgn != null
                  ? formatNgn(selection.priceNgn)
                  : "Set by Admin Offer (NGN)"}
              </span>
            </div>

            <div>
              <label
                htmlFor="checkout-email"
                className="block text-[13px] font-semibold text-ink"
              >
                Email Address
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-12 w-full rounded-md border border-sand/80 bg-white px-4 text-[15px] text-ink placeholder:text-ink-muted focus:border-burgundy focus:outline-none"
              />
              <p className="mt-1.5 text-[12px] text-ink-muted">
                Your magic sign-in link will be sent to this email after
                payment.
              </p>
            </div>

            <div>
              <label
                htmlFor="checkout-name"
                className="block text-[13px] font-semibold text-ink"
              >
                First Name{" "}
                <span className="font-normal text-ink-muted">(Optional)</span>
              </label>
              <input
                id="checkout-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your first name"
                className="mt-1.5 h-12 w-full rounded-md border border-sand/80 bg-white px-4 text-[15px] text-ink placeholder:text-ink-muted focus:border-burgundy focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-burgundy text-[15px] font-medium text-cream transition-colors hover:bg-burgundy-hover"
            >
              <Lock className="h-4 w-4" />
              {selection.priceNgn != null
                ? `Continue to Paystack · ${formatNgn(selection.priceNgn)}`
                : "Continue to Paystack"}
            </button>

            <p className="text-center text-[12px] text-ink-muted">
              Secured by Paystack &middot; Instant magic-link access
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
