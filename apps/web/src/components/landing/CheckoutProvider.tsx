"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { CheckoutSelection } from "@/lib/landing-data";

const CheckoutSheet = dynamic(
  () => import("./CheckoutSheet").then((m) => m.CheckoutSheet),
  { ssr: false }
);

interface CheckoutContextValue {
  openCheckout: (selection: CheckoutSelection) => void;
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null);

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<CheckoutSelection | null>(null);

  const openCheckout = useCallback((next: CheckoutSelection) => {
    setSelection(next);
  }, []);

  const closeCheckout = useCallback(() => {
    setSelection(null);
  }, []);

  return (
    <CheckoutContext.Provider value={{ openCheckout }}>
      {children}
      {selection ? (
        <CheckoutSheet selection={selection} onClose={closeCheckout} />
      ) : null}
    </CheckoutContext.Provider>
  );
}

export function CheckoutTriggerButton({
  selection,
  disabled = false,
  className,
  children,
}: {
  selection: CheckoutSelection;
  disabled?: boolean;
  className: string;
  children: ReactNode;
}) {
  const ctx = useContext(CheckoutContext);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => ctx?.openCheckout(selection)}
      className={className}
    >
      {children}
    </button>
  );
}
