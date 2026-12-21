"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, RefreshCw } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function ResendMagicLink({ email }: { email: string }) {
  const [cooldown, setCooldown] = useState(45);
  const [sending, setSending] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (!email) return null;

  const handleResend = async () => {
    if (cooldown > 0 || sending) return;
    setSending(true);
    setError(null);
    setResent(false);

    try {
      const { error: authError } = await authClient.signIn.magicLink({
        email,
        callbackURL: "/app",
      });

      if (authError) {
        setError(authError.message || "Could not resend link right now.");
      } else {
        setResent(true);
        setCooldown(60);
      }
    } catch {
      setError("Network error while resending. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-6 space-y-2.5">
      {resent && (
        <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-olive">
          <Check className="h-4 w-4" />
          A fresh sign-in link has been sent.
        </p>
      )}

      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={cooldown > 0 || sending}
        onClick={handleResend}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-burgundy/45 bg-transparent px-5 text-[14px] font-medium text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy/5 disabled:cursor-not-allowed disabled:opacity-55"
      >
        {sending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending new link...
          </>
        ) : cooldown > 0 ? (
          <span className="tabular-nums">Resend link in {cooldown}s</span>
        ) : (
          <>
            <RefreshCw className="h-4 w-4" />
            Resend Magic Link
          </>
        )}
      </button>
    </div>
  );
}
