import { adminMessages, db, desc, user } from "@atelier/db";
import { AdminCommunicationsCenter } from "@/components/admin/AdminCommunicationsCenter";

export default async function AdminCommunicationsPage() {
  const [members, logs] = await Promise.all([
    db
      .select({ id: user.id, name: user.name, email: user.email })
      .from(user)
      .orderBy(desc(user.createdAt)),
    db
      .select()
      .from(adminMessages)
      .orderBy(desc(adminMessages.createdAt))
      .limit(50),
  ]);

  return (
    <AdminCommunicationsCenter
      members={members.map((m) => ({
        id: m.id,
        name: m.name || "Member",
        email: m.email,
      }))}
      logs={logs.map((l) => ({
        id: l.id,
        recipientLabel: l.recipientLabel,
        channel: l.channel,
        subject: l.subject,
        body: l.body,
        status: l.status,
        sentBy: l.sentBy,
        createdAt: l.createdAt.toISOString(),
      }))}
    />
  );
}
