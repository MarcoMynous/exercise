import Link from "next/link";
import { ArrowRight, Check, Moon } from "lucide-react";

type DayState = "done" | "rest" | "today" | "upcoming";

const DAYS: { short: string; label: string; state: DayState }[] = [
  { short: "M", label: "Mon", state: "done" },
  { short: "T", label: "Tue", state: "done" },
  { short: "W", label: "Wed", state: "rest" },
  { short: "Thu", label: "Today", state: "today" },
  { short: "F", label: "Fri", state: "upcoming" },
  { short: "S", label: "Sat", state: "upcoming" },
  { short: "S", label: "Sun", state: "rest" },
];

export function WeeklyActivityStrip({
  weeklyTargetLabel,
}: {
  weeklyTargetLabel: string;
}) {
  return (
    <section
      aria-labelledby="weekly-activity-title"
      className="flex flex-col gap-4 py-1 lg:col-span-7"
    >
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2
            id="weekly-activity-title"
            className="font-serif text-[22px] font-semibold leading-[28px] text-deep-charcoal"
          >
            Your weekly activity
          </h2>
          <p className="text-[14px] leading-[22px] text-muted-sage">
            2 of {weeklyTargetLabel} workouts completed
          </p>
        </div>
        <Link
          href="/app/progress"
          className="inline-flex shrink-0 items-center gap-1 text-[14px] font-semibold text-burgundy transition-colors hover:text-burgundy-hover"
        >
          <span>View progress</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Seven Circular Day Indicators (Mon–Sun) */}
      <div className="grid grid-cols-7 gap-2 pt-1">
        {DAYS.map((day) => (
          <div
            key={day.label}
            className="flex flex-col items-center gap-1.5"
          >
            {day.state === "done" && (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-soft-sage text-dark-forest sm:h-11 sm:w-11">
                <Check className="h-[18px] w-[18px]" strokeWidth={2.2} />
              </div>
            )}
            {day.state === "rest" && (
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-soft-sage bg-pure-white text-muted-sage sm:h-11 sm:w-11">
                <Moon className="h-4 w-4" strokeWidth={1.7} />
              </div>
            )}
            {day.state === "today" && (
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-burgundy bg-burgundy-tint text-[11px] font-semibold text-burgundy sm:h-11 sm:w-11">
                {day.short}
              </div>
            )}
            {day.state === "upcoming" && (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-soft-mist text-[12px] font-medium text-muted-sage sm:h-11 sm:w-11">
                {day.short}
              </div>
            )}

            <span
              className={`text-[12px] leading-[18px] ${
                day.state === "today"
                  ? "font-semibold text-burgundy"
                  : day.state === "done"
                    ? "text-deep-charcoal"
                    : "text-muted-sage"
              }`}
            >
              {day.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
