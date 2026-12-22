import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { desc, db, eq, progressMetrics } from "@atelier/db";
import { auth } from "@/lib/auth";

export default async function ProgressPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const entries = await db
    .select()
    .from(progressMetrics)
    .where(eq(progressMetrics.userId, session.user.id))
    .orderBy(desc(progressMetrics.recordedAt));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-semibold uppercase tracking-[1.5px] text-muted-sage">
          PROGRESS &amp; CHECK-INS
        </span>
        <h1 className="font-serif text-[34px] font-medium leading-tight text-deep-charcoal sm:text-[40px]">
          Your Personal Milestones
        </h1>
        <p className="text-[15.5px] text-muted-sage">
          Track your workout consistency, baseline measurements, and weekly
          Personal Coaching check-ins.
        </p>
      </div>

      <div className="rounded-2xl border border-neutral-border bg-pure-white p-6">
        <h2 className="font-serif text-[22px] font-semibold text-deep-charcoal">
          Logged Measurements History
        </h2>
        {entries.length === 0 ? (
          <p className="mt-3 text-[14px] text-muted-sage">
            No baseline measurements logged yet. Your future weekly check-ins
            and progress updates will be preserved here.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-neutral-border">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5 text-[14px]"
              >
                <div>
                  <p className="font-semibold text-deep-charcoal">
                    Week {entry.weekNumber}
                    {entry.weekNumber === 0 ? " · Starting Baseline" : ""}
                  </p>
                  {entry.notes && (
                    <p className="text-[13px] text-muted-sage">{entry.notes}</p>
                  )}
                </div>
                <div className="flex items-center gap-4 font-semibold tabular-nums text-burgundy">
                  {entry.weightKg && <span>{entry.weightKg} kg</span>}
                  {entry.waistCm && (
                    <span className="text-dark-forest">
                      {entry.waistCm} cm waist
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
