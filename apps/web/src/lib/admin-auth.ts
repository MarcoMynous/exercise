import { headers } from "next/headers";
import { auditLogs, db, eq, user } from "@atelier/db";
import { auth } from "@/lib/auth";

const ADMIN_EMAILS = new Set([
  "ulonnamugochukwu@gmail.com",
  (process.env.ADMIN_DEFAULT_EMAIL || "admin@dreambody.fit").toLowerCase(),
]);

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export async function getAdminSession(): Promise<AdminUser | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) return null;

  const [dbUser] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);

  if (!dbUser) return null;

  const isAdmin =
    dbUser.role === "admin" ||
    ADMIN_EMAILS.has(dbUser.email.toLowerCase());

  if (!isAdmin) return null;

  return {
    id: dbUser.id,
    name: dbUser.name || "Administrator",
    email: dbUser.email,
    role: dbUser.role || "admin",
  };
}

export async function logAuditEvent(params: {
  actorId: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: string;
}) {
  await db.insert(auditLogs).values({
    actorId: params.actorId,
    actorEmail: params.actorEmail,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId ?? "",
    details: params.details ?? "",
  });
}
