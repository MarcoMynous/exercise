import {
  db,
  payments,
  programEnrollments,
  progressMetrics,
  recipes,
  trainingPrograms,
  user,
  workoutCompletions,
} from "@atelier/db";

export default async function AdminReportsPage() {
  const [
    paymentRows,
    memberRows,
    enrollmentRows,
    completionRows,
    checkInRows,
    programRows,
    recipeRows,
  ] = await Promise.all([
    db.select().from(payments),
    db.select({ id: user.id }).from(user),
    db.select().from(programEnrollments),
    db.select({ id: workoutCompletions.id }).from(workoutCompletions),
    db.select({ id: progressMetrics.id }).from(progressMetrics),
    db.select().from(trainingPrograms),
    db.select().from(recipes),
  ]);

  const paidRows = paymentRows.filter((p) => p.status === "successful");
  const totalRevenue = paidRows.reduce((s, p) => s + p.amountNgn, 0);
  const avgOrder =
    paidRows.length > 0 ? Math.round(totalRevenue / paidRows.length) : 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
          Reports
        </h1>
        <p className="mt-0.5 text-[14px] text-muted-sage">
          Real business performance derived exclusively from verified Neon
          records.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-neutral-border bg-pure-white p-5">
          <p className="text-[12px] font-semibold text-muted-sage">
            Verified revenue
          </p>
          <p className="mt-2 text-[26px] font-semibold tabular-nums text-deep-charcoal">
            ₦{totalRevenue.toLocaleString("en-NG")}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-border bg-pure-white p-5">
          <p className="text-[12px] font-semibold text-muted-sage">
            Average order value
          </p>
          <p className="mt-2 text-[26px] font-semibold tabular-nums text-deep-charcoal">
            ₦{avgOrder.toLocaleString("en-NG")}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-border bg-pure-white p-5">
          <p className="text-[12px] font-semibold text-muted-sage">
            Workouts logged
          </p>
          <p className="mt-2 text-[26px] font-semibold tabular-nums text-dark-forest">
            {completionRows.length}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-border bg-pure-white p-5">
          <p className="text-[12px] font-semibold text-muted-sage">
            Check-ins submitted
          </p>
          <p className="mt-2 text-[26px] font-semibold tabular-nums text-burgundy">
            {checkInRows.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-neutral-border bg-pure-white p-6">
          <h2 className="text-[16px] font-semibold text-deep-charcoal">
            Program enrollment breakdown
          </h2>
          <div className="mt-4 divide-y divide-neutral-border">
            {programRows.map((p) => {
              const count = enrollmentRows.filter(
                (e) => e.programId === p.id
              ).length;
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-3 text-[14px]"
                >
                  <span className="font-medium text-deep-charcoal">
                    {p.title}
                  </span>
                  <span className="font-semibold tabular-nums text-burgundy">
                    {count} enrolled
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-neutral-border bg-pure-white p-6">
          <h2 className="text-[16px] font-semibold text-deep-charcoal">
            Catalog summary ({memberRows.length} members)
          </h2>
          <div className="mt-4 divide-y divide-neutral-border">
            {recipeRows.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between py-3 text-[14px]"
              >
                <span className="font-medium text-deep-charcoal">{r.name}</span>
                <span className="text-[13px] font-semibold tabular-nums text-muted-sage">
                  {r.access === "free"
                    ? "Free preview"
                    : `₦${r.priceNgn.toLocaleString("en-NG")}`}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
