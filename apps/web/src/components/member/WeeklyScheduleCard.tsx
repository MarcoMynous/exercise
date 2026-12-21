import { Check, Footprints, Sparkles } from "lucide-react";

const WEEK_DAYS = [
  { day: "MON", label: "Upper Body", status: "done" as const },
  { day: "TUE", label: "Core + Flow", status: "done" as const },
  { day: "WED", label: "Lower Body", status: "today" as const },
  { day: "THU", label: "Conditioning", status: "upcoming" as const },
  { day: "FRI", label: "Glute Sculpt", status: "upcoming" as const },
  { day: "SAT", label: "Active Walk", status: "recovery" as const },
  { day: "SUN", label: "Rest & Check-In", status: "rest" as const },
];

export function WeeklyScheduleCard() {
  return (
    <section className="rounded-xl border border-sand/60 bg-light-sand/70 p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
            WEEKLY SCHEDULE
          </p>
          <h4 className="mt-1 font-serif text-[24px] font-medium leading-tight text-ink">
            Weekly Rhythm &amp; Consistency
          </h4>
        </div>
        <span className="text-[13px] font-semibold tabular-nums text-olive">
          2 of 5 Completed
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-7">
        {WEEK_DAYS.map((item) => {
          const isToday = item.status === "today";
          const isDone = item.status === "done";
          return (
            <div
              key={item.day}
              className={`flex min-h-[104px] flex-col items-center justify-between rounded-lg p-3 text-center transition-colors ${
                isToday
                  ? "col-span-2 bg-burgundy text-cream shadow-sm sm:col-span-1"
                  : "border border-sand/50 bg-white text-ink"
              }`}
            >
              <span
                className={`text-[10.5px] font-semibold uppercase tracking-[0.12em] ${
                  isToday ? "text-sand" : "text-ink-muted"
                }`}
              >
                {isToday ? `${item.day} · TODAY` : item.day}
              </span>

              <div
                className={`my-1.5 flex h-7 w-7 items-center justify-center rounded-full ${
                  isToday
                    ? "bg-cream text-burgundy"
                    : isDone
                      ? "bg-olive-soft text-olive"
                      : "bg-light-sand text-ink-secondary"
                }`}
              >
                {isDone ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                ) : isToday ? (
                  <span className="h-2.5 w-2.5 rounded-full bg-burgundy" />
                ) : item.status === "recovery" ? (
                  <Footprints className="h-3.5 w-3.5 text-olive" />
                ) : item.status === "rest" ? (
                  <Sparkles className="h-3.5 w-3.5 text-olive" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-ink-muted/50" />
                )}
              </div>

              <span
                className={`w-full truncate text-[12px] font-medium ${
                  isToday ? "text-cream" : "text-ink-secondary"
                }`}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
