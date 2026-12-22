"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const DEFAULT_ADMIN_EMAIL = "admin@dreambody.fit";

export function SignInForm({ initialEmail = "" }: { initialEmail?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [passwordStep, setPasswordStep] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!normalized) return;

    setError(null);

    // Step 1 -> Step 2: If the default admin email is entered, prompt for admin password
    if (normalized === DEFAULT_ADMIN_EMAIL && !passwordStep) {
      setPasswordStep(true);
      return;
    }

    setLoading(true);

    try {
      if (passwordStep && normalized === DEFAULT_ADMIN_EMAIL) {
        if (!password) {
          setError("Please enter your admin password.");
          setLoading(false);
          return;
        }

        // Ensure the admin account is initialized & role-verified in Neon
        const readyRes = await fetch("/api/auth/admin-ready", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: normalized, password }),
        });

        if (!readyRes.ok) {
          const data = await readyRes.json().catch(() => ({}));
          setError(data.error || "Invalid admin password.");
          setLoading(false);
          return;
        }

        const { error: signInError } = await authClient.signIn.email({
          email: normalized,
          password,
        });

        if (signInError) {
          setError(signInError.message || "Invalid admin password.");
          setLoading(false);
          return;
        }

        router.push("/admin");
        router.refresh();
        return;
      }

      // Standard member passwordless Magic Link flow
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

      router.push(
        `/sign-in/check-email?email=${encodeURIComponent(normalized)}`
      );
    } catch {
      setError(
        "Something went wrong while signing in. Please check your connection and try again."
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
            autoFocus={!passwordStep}
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (passwordStep) {
                setPasswordStep(false);
                setPassword("");
              }
            }}
            placeholder="Enter your email address"
            disabled={loading}
            className="h-[52px] w-full rounded-[10px] border border-neutral-border bg-soft-mist/60 pl-11 pr-4 text-[16px] text-deep-charcoal placeholder:text-muted-sage transition-colors focus:border-burgundy focus:bg-pure-white focus:outline-none disabled:opacity-60"
          />
        </div>
        {!passwordStep && (
          <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
            Use the email address connected to your Dream Body purchase or
            account.
          </p>
        )}
      </div>

      {passwordStep && (
        <div className="animate-editorial-up">
          <div className="flex items-center justify-between">
            <label
              htmlFor="admin-password"
              className="block text-[13px] font-semibold tracking-[0.02em] text-ink"
            >
              Admin Password
            </label>
            <button
              type="button"
              onClick={() => {
                setPasswordStep(false);
                setPassword("");
                setError(null);
              }}
              className="cursor-pointer text-[12px] font-medium text-burgundy hover:underline"
            >
              Change email
            </button>
          </div>
          <div className="relative mt-2">
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            />
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              autoFocus
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              disabled={loading}
              className="h-[52px] w-full rounded-[10px] border border-neutral-border bg-soft-mist/60 pl-11 pr-11 text-[16px] text-deep-charcoal placeholder:text-muted-sage transition-colors focus:border-burgundy focus:bg-pure-white focus:outline-none disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-ink-muted hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
            Admin account recognized. Enter your password to open the Admin
            Workspace directly.
          </p>
        </div>
      )}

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
        disabled={loading || !email.trim() || (passwordStep && !password)}
        className="group inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-burgundy px-6 text-[15px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {passwordStep ? "Signing in to Admin..." : "Sending link..."}
          </>
        ) : passwordStep ? (
          <>
            Sign In to Admin Workspace
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </>
        ) : (
          <>
            Send sign-in link
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </>
        )}
      </button>
    </form>
  );
}
