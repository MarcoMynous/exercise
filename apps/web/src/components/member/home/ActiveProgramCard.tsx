import Link from "next/link";

export function ActiveProgramCard() {
  return (
    <section
      aria-labelledby="active-program-title"
      className="flex flex-col gap-4 rounded-[14px] border border-neutral-border bg-pure-white p-6 lg:col-span-5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <span className="text-[11.5px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
            ACTIVE PROGRAM
          </span>
          <h2
            id="active-program-title"
            className="mt-0.5 font-serif text-[22px] font-semibold leading-[28px] text-deep-charcoal"
          >
            Dream Body Program
          </h2>
        </div>
        <span className="shrink-0 text-[12px] font-medium tabular-nums text-muted-sage">
          Week 3 of 8
        </span>
      </div>

      <div
        className="h-2 w-full overflow-hidden rounded-full bg-soft-mist"
        role="progressbar"
        aria-valuenow={38}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full w-[38%] rounded-full bg-burgundy" />
      </div>

      <div className="flex items-center justify-between gap-4 pt-1">
        <span className="text-[12.5px] text-muted-sage">
          Next: Upper Body Strength
        </span>
        <Link
          href="/app/training"
          className="shrink-0 text-[14px] font-semibold text-burgundy transition-colors hover:text-burgundy-hover"
        >
          View program
        </Link>
      </div>
    </section>
  );
}
