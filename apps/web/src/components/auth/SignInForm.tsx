"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Mail } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!normalized) return;

    setLoading(true);
    setError(null);

    try {
      const { error: authError } = await authClient.signIn.magicLink({
        email: normalized,
        callbackURL: "/app",
      });

      if (authError) {
        setError(
          authError.message ||
            "We couldn't send your sign-in link right now. Please try again."
        );
        setLoading(false);
        return;
      }

      router.push(`/sign-in/check-email?email=${encodeURIComponent(normalized)}`);
    } catch {
      setError(
        "Something went wrong while sending your link. Please check your connection and try again."
      );
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
      <div>
        <label
          htmlFor="sign-in-email"
          className="block text-[13px] font-semibold tracking-[0.02em] text-ink"
        >
          Email Address
        </label>
        <div className="relative mt-2">
          <Mail
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="sign-in-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            disabled={loading}
            className="h-[52px] w-full rounded-md border border-sand/80 bg-cream/40 pl-11 pr-4 text-[16px] text-ink placeholder:text-ink-muted transition-colors focus:border-burgundy focus:bg-white focus:outline-none disabled:opacity-60"
          />
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
          Use the email address connected to your Dream Body purchase or
          account.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-danger/30 bg-danger-soft px-4 py-3 text-[13.5px] leading-snug text-danger"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !email.trim()}
        className="group inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-burgundy px-6 text-[15px] font-medium text-cream transition-colors hover:bg-burgundy-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending your link...
          </>
        ) : (
          <>
            Send Magic Link
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </>
        )}
      </button>
    </form>
  );
}
