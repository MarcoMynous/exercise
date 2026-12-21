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
    <div className="space-y-7">
      <div>
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-burgundy">
          PROGRESS &amp; CHECK-INS
        </p>
        <h2 className="mt-1 font-serif text-[36px] font-medium leading-tight text-ink">
          Your Personal{" "}
          <span className="italic font-normal text-burgundy">Milestones</span>
        </h2>
        <p className="mt-2 text-[15px] text-ink-secondary">
          Track your workout consistency, baseline measurements, and weekly
          Personal Coaching check-ins.
        </p>
      </div>

      <div className="rounded-xl border border-sand/60 bg-white p-6">
        <h3 className="font-serif text-[24px] font-medium text-ink">
          Logged Measurements History
        </h3>
        {entries.length === 0 ? (
          <p className="mt-3 text-[14.5px] text-ink-secondary">
            No baseline measurements logged yet. Your future weekly check-ins
            and progress updates will be preserved here.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-sand/50">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5 text-[14px]"
              >
                <div>
                  <p className="font-semibold text-ink">
                    Week {entry.weekNumber}
                    {entry.weekNumber === 0 ? " · Starting Baseline" : ""}
                  </p>
                  {entry.notes && (
                    <p className="text-[13px] text-ink-secondary">
                      {entry.notes}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-4 font-semibold tabular-nums text-burgundy">
                  {entry.weightKg && <span>{entry.weightKg} kg</span>}
                  {entry.waistCm && (
                    <span className="text-olive">{entry.waistCm} cm waist</span>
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
