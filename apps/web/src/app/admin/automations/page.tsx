import { asc, automationRules, db } from "@atelier/db";
import { AdminAutomationsManager } from "@/components/admin/AdminAutomationsManager";

export default async function AdminAutomationsPage() {
  const rows = await db
    .select()
    .from(automationRules)
    .orderBy(asc(automationRules.name));

  return (
    <AdminAutomationsManager
      rules={rows.map((r) => ({
        id: r.id,
        name: r.name,
        triggerKey: r.triggerKey,
        audience: r.audience,
        channel: r.channel,
        scheduleLabel: r.scheduleLabel,
        templateBody: r.templateBody,
        stopOnComplete: r.stopOnComplete,
        isActive: r.isActive,
      }))}
    />
  );
}
