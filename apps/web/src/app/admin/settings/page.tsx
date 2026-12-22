import { businessSettings, db } from "@atelier/db";
import { AdminSettingsConsole } from "@/components/admin/AdminSettingsConsole";

export default async function AdminSettingsPage() {
  const rows = await db.select().from(businessSettings);
  const map: Record<string, Record<string, unknown>> = {};
  for (const row of rows) {
    map[row.key] = row.value ?? {};
  }

  return (
    <AdminSettingsConsole
      initialSettings={map}
      integrationStatus={{
        neon: Boolean(process.env.DATABASE_URL),
        smtp: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
        paystack: Boolean(process.env.PAYSTACK_SECRET_KEY),
        r2: Boolean(process.env.R2_ACCESS_KEY_ID && process.env.R2_BUCKET_NAME),
        whatsapp: Boolean(
          process.env.WHATSAPP_ACCESS_TOKEN &&
            process.env.WHATSAPP_PHONE_NUMBER_ID
        ),
      }}
    />
  );
}
