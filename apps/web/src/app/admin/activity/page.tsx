import { auditLogs, db, desc } from "@atelier/db";

export default async function AdminActivityPage() {
  const rows = await db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(100);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-deep-charcoal">
          Activity &amp; Audit History
        </h1>
        <p className="mt-0.5 text-[14px] text-muted-sage">
          Immutable chronological log of administrative actions across the
          workspace.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-neutral-border bg-pure-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-neutral-border bg-soft-mist/70 text-[11.5px] font-semibold uppercase tracking-[1px] text-muted-sage">
              <tr>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-border">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-10 text-center text-muted-sage"
                  >
                    No administrative actions recorded yet.
                  </td>
                </tr>
              ) : (
                rows.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3">
                      <span className="rounded bg-soft-mist px-2 py-0.5 text-[12px] font-semibold text-deep-charcoal">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-sage">
                      {log.actorEmail}
                    </td>
                    <td className="px-4 py-3 text-deep-charcoal">
                      {log.details}
                    </td>
                    <td className="px-4 py-3 text-right text-[12px] tabular-nums text-muted-sage">
                      {log.createdAt.toLocaleString("en-GB")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
