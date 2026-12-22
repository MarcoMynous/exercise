import type { Metadata } from "next";
import Link from "next/link";
import { Check, ExternalLink, Mail } from "lucide-react";
import { BRAND } from "@/lib/landing-data";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { ResendMagicLink } from "@/components/auth/ResendMagicLink";

export const metadata: Metadata = {
  title: `Check Your Inbox — ${BRAND.name}`,
  description:
    "Your Dream Body magic sign-in link has been sent. Check your inbox or spam folder.",
};

export default async function CheckEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email.trim() : "";

  return (
    <AuthSplitLayout>
      <div className="animate-editorial-up">
        {/* Refined Pale Sage Envelope + Forest Checkmark */}
        <div className="relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-pale-sage text-dark-forest">
          <Mail className="h-6 w-6" strokeWidth={1.6} />
          <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-pure-white bg-dark-forest text-pure-white">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        </div>

        <h1 className="mt-6 font-serif text-[38px] font-medium leading-[1.08] text-deep-charcoal sm:text-[44px]">
          Check your{" "}
          <span className="italic font-normal text-burgundy">inbox.</span>
        </h1>

        <p className="mt-2.5 text-[15px] leading-[1.65] text-muted-sage">
          We&apos;ve sent a secure sign-in link to your email address.
        </p>

        {/* Soft Mist Email Pill + Edit Action */}
        {email && (
          <div className="mt-5 flex items-center justify-between gap-3 rounded-[12px] border border-neutral-border bg-soft-mist px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-muted-sage" />
              <span className="truncate text-[14px] font-semibold text-deep-charcoal">
                {email}
              </span>
            </div>
            <Link
              href={`/sign-in?email=${encodeURIComponent(email)}`}
              className="shrink-0 text-[13px] font-semibold text-burgundy hover:underline"
            >
              Edit
            </Link>
          </div>
        )}

        <p className="mt-4 text-[14px] leading-[1.65] text-muted-sage">
          Open the email and select the sign-in button to continue your wellness
          journey.
        </p>

        {/* Primary Action: Open Email App */}
        <div className="mt-6">
          <a
            href="mailto:"
            className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-burgundy px-6 text-[15px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
          >
            Open email app
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        <ResendMagicLink email={email} />

        <p className="mt-5 text-[12.5px] leading-relaxed text-muted-sage">
          Remember to check your <strong>Spam / Junk</strong> or{" "}
          <strong>Promotions</strong> folder. The link expires in 10 minutes and
          can be used once.
        </p>

        <div className="mt-6 border-t border-neutral-border pt-5">
          <Link
            href={
              email ? `/sign-in?email=${encodeURIComponent(email)}` : "/sign-in"
            }
            className="text-[13.5px] font-semibold text-deep-charcoal transition-colors hover:text-burgundy"
          >
            ← Back to sign in
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}
