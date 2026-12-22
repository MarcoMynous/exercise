import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { runAutomatedReminders } from "@/lib/cron-jobs";

function isAuthorizedCron(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runAutomatedReminders("vercel-cron@system");
  return NextResponse.json({ ok: true, ...result });
}

export async function POST() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const result = await runAutomatedReminders(admin.email);
  return NextResponse.json({ ok: true, ...result });
}
