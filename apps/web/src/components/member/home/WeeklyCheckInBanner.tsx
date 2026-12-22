import Link from "next/link";

export function WeeklyCheckInBanner() {
  return (
    <section
      aria-labelledby="checkin-title"
      className="flex flex-col justify-between gap-5 rounded-2xl bg-pale-sage p-6 sm:flex-row sm:items-center"
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2
            id="checkin-title"
            className="font-serif text-[22px] font-semibold leading-[28px] text-deep-charcoal"
          >
            Your weekly check-in
          </h2>
          <span className="rounded-full bg-pure-white px-3 py-0.5 text-[12px] font-medium text-dark-forest">
            Due Sunday
          </span>
        </div>
        <p className="text-[14px] leading-[22px] text-deep-charcoal">
          Share how your week went with your coach.
        </p>
      </div>

      <Link
        href="/app/progress/check-in"
        className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-burgundy px-7 text-[14px] font-semibold text-pure-white transition-colors duration-150 hover:bg-burgundy-hover"
      >
        Complete check-in
      </Link>
    </section>
  );
}
