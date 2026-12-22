import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/landing-data";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: `Sign In — ${BRAND.name}`,
  description:
    "Sign in securely to your Dream Body account with a passwordless email magic link.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;
  const initialEmail =
    typeof params.email === "string" ? params.email.trim() : "";

  return (
    <AuthSplitLayout>
      <div className="animate-editorial-up">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-dark-forest">
          MEMBER SIGN IN
        </p>
        <h1 className="mt-3 font-serif text-[40px] font-medium leading-[1.06] text-deep-charcoal sm:text-[46px]">
          Welcome{" "}
          <span className="italic font-normal text-burgundy">back.</span>
        </h1>
        <p className="mt-2.5 text-[15.5px] font-medium text-deep-charcoal/85">
          Your journey continues here.
        </p>
        <p className="mt-1.5 text-[14.5px] leading-[1.65] text-muted-sage">
          Enter your email address and we&apos;ll send you a secure link to sign
          in.
        </p>

        <SignInForm initialEmail={initialEmail} />

        <div className="mt-6 flex items-center gap-2 text-[12.5px] text-muted-sage">
          <ShieldCheck className="h-4 w-4 shrink-0 text-dark-forest" />
          <span>Secure, password-free access.</span>
        </div>

        <div className="mt-7 border-t border-neutral-border pt-6 text-[13.5px] text-muted-sage">
          New here?{" "}
          <Link
            href="/#journey"
            className="font-semibold text-burgundy underline underline-offset-4 transition-colors hover:text-burgundy-hover"
          >
            Explore our programs
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}
