import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

interface SuccessStateProps {
  headline: string;
  message: string;
  primaryHref?: string;
  primaryLabel: string;
  onPrimaryClick?: () => void;
  secondaryHref?: string;
  secondaryLabel?: string;
  stats?: { label: string; value: string }[];
}

export function SuccessState({
  headline,
  message,
  primaryHref,
  primaryLabel,
  onPrimaryClick,
  secondaryHref,
  secondaryLabel,
  stats,
}: SuccessStateProps) {
  return (
    <div className="animate-editorial-up mx-auto flex max-w-[480px] flex-col items-center py-10 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-pale-sage text-dark-forest">
        <Check className="h-7 w-7" strokeWidth={2.2} />
      </div>

      <h1 className="mt-6 font-serif text-[36px] font-medium leading-tight text-deep-charcoal sm:text-[42px]">
        {headline}
      </h1>
      <p className="mt-2.5 text-[15.5px] leading-relaxed text-muted-sage">
        {message}
      </p>

      {stats && stats.length > 0 && (
        <div className="mt-7 grid w-full grid-cols-3 gap-3 rounded-2xl bg-pale-sage p-5">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-[22px] font-semibold tabular-nums text-deep-charcoal">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11.5px] font-medium text-muted-sage">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        {primaryHref ? (
          <Link
            href={primaryHref}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-burgundy px-7 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
          >
            {primaryLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={onPrimaryClick}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-burgundy px-7 text-[14px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
          >
            {primaryLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}

        {secondaryHref && secondaryLabel && (
          <Link
            href={secondaryHref}
            className="inline-flex h-12 items-center justify-center rounded-xl border border-neutral-border bg-pure-white px-6 text-[14px] font-semibold text-deep-charcoal transition-colors hover:bg-soft-mist"
          >
            {secondaryLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
