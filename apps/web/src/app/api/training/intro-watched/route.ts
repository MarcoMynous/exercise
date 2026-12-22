import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { and, db, eq, programEnrollments } from "@atelier/db";
import { auth } from "@/lib/auth";

const watchedSchema = z.object({
  programId: z.string().uuid(),
});

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = watchedSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid programId required" }, { status: 400 });
  }

  await db
    .update(programEnrollments)
    .set({ introVideoWatched: true, updatedAt: new Date() })
    .where(
      and(
        eq(programEnrollments.userId, session.user.id),
        eq(programEnrollments.programId, parsed.data.programId)
      )
    );

  return NextResponse.json({ ok: true });
}
