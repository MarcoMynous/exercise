import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/landing-data";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: `Sign In — ${BRAND.name}`,
  description:
    "Sign in securely to your Dream Body member account with a passwordless email magic link.",
};

export default function SignInPage() {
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

      {/* Centered Editorial Sign-In Card */}
      <main className="flex flex-1 items-center justify-center px-5 pb-16 pt-6 sm:px-6">
        <div className="animate-editorial-up w-full max-w-[460px]">
          <div className="rounded-2xl border border-neutral-border bg-pure-white p-7 shadow-xs sm:p-10">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-dark-forest">
              MEMBER SIGN IN
            </p>
            <h1 className="mt-3 font-serif text-[38px] font-medium leading-[1.08] text-deep-charcoal sm:text-[44px]">
              Welcome{" "}
              <span className="italic font-normal text-burgundy">back.</span>
            </h1>
            <p className="mt-3 text-[15px] leading-[1.65] text-muted-sage">
              Enter your email address and we&apos;ll send you a secure sign-in
              link. No password needed.
            </p>

            <SignInForm />

            <div className="mt-7 flex items-center justify-center gap-2 border-t border-neutral-border pt-5 text-[12.5px] text-muted-sage">
              <ShieldCheck className="h-4 w-4 shrink-0 text-dark-forest" />
              <span>Passwordless magic link · Expires in 10 minutes</span>
            </div>
          </div>

          <p className="mt-6 text-center text-[13.5px] text-muted-sage">
            New to {BRAND.name}?{" "}
            <Link
              href="/#journey"
              className="font-semibold text-burgundy underline underline-offset-4 hover:text-burgundy-hover"
            >
              Explore programs &amp; cookbook
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
