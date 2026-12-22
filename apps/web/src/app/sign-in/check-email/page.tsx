import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
import { BRAND } from "@/lib/landing-data";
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
    <div className="flex min-h-dvh flex-col bg-soft-mist text-deep-charcoal">
      {/* Minimal Top Bar */}
      <header className="mx-auto flex h-20 w-full max-w-[1280px] items-center justify-between px-5 sm:px-6 lg:px-16">
        <Link
          href="/"
          className="font-serif text-[25px] font-semibold tracking-[0.02em] text-burgundy transition-opacity hover:opacity-80"
        >
          {BRAND.name}.
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted-sage transition-colors hover:text-burgundy"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </header>

      {/* Centered Confirmation Card */}
      <main className="flex flex-1 items-center justify-center px-5 pb-16 pt-6 sm:px-6">
        <div className="animate-editorial-up w-full max-w-[480px]">
          <div className="rounded-2xl border border-neutral-border bg-pure-white p-7 text-center shadow-xs sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pale-sage text-dark-forest">
              <MailCheck className="h-6 w-6" strokeWidth={1.7} />
            </div>

            <p className="mt-6 text-[11.5px] font-semibold uppercase tracking-[0.22em] text-dark-forest">
              MAGIC LINK SENT
            </p>
            <h1 className="mt-2.5 font-serif text-[36px] font-medium leading-[1.1] text-deep-charcoal sm:text-[42px]">
              Check your{" "}
              <span className="italic font-normal text-burgundy">inbox.</span>
            </h1>

            <p className="mt-4 text-[15px] leading-[1.7] text-muted-sage">
              We&apos;ve sent a secure sign-in link to{" "}
              {email ? (
                <span className="font-semibold text-deep-charcoal">{email}</span>
              ) : (
                "your email address"
              )}
              .
            </p>

            {/* Clear Inbox / Spam Reminder Box */}
            <div className="mt-6 rounded-xl bg-pale-sage/80 p-4 text-left text-[13.5px] leading-[1.65] text-deep-charcoal">
              <p className="font-semibold text-burgundy">
                Don&apos;t see it right away?
              </p>
              <p className="mt-1">
                Please check your <strong>Inbox</strong>,{" "}
                <strong>Spam / Junk</strong>, or <strong>Promotions</strong>{" "}
                folder. The link expires in 10 minutes and works once.
              </p>
            </div>

            <ResendMagicLink email={email} />

            <div className="mt-6 border-t border-neutral-border pt-5">
              <Link
                href="/sign-in"
                className="text-[13.5px] font-medium text-muted-sage transition-colors hover:text-burgundy"
              >
                Entered the wrong email?{" "}
                <span className="font-semibold text-burgundy underline underline-offset-4">
                  Use a different address
                </span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
