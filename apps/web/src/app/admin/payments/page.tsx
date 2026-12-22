import { db, desc, payments } from "@atelier/db";
import { PaymentsConsole } from "@/components/admin/PaymentsConsole";

export default async function AdminPaymentsPage() {
  const rows = await db
    .select()
    .from(payments)
    .orderBy(desc(payments.createdAt));

  return (
    <PaymentsConsole
      rows={rows.map((r) => ({
        id: r.id,
        customerName: r.customerName,
        customerEmail: r.customerEmail,
        productType: r.productType,
        productName: r.productName,
        amountNgn: r.amountNgn,
        feeNgn: r.feeNgn,
        status: r.status,
        providerRef: r.providerRef,
        createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}
