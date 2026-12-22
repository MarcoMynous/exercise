import { NextResponse } from "next/server";
import { db, eq, user } from "@atelier/db";
import { auth } from "@/lib/auth";

const DEFAULT_ADMIN_EMAIL = (
  process.env.ADMIN_DEFAULT_EMAIL || "admin@dreambody.fit"
).toLowerCase();
const DEFAULT_ADMIN_PASSWORD =
  process.env.ADMIN_DEFAULT_PASSWORD || "DreamBodyAdmin2026!";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (email !== DEFAULT_ADMIN_EMAIL) {
    return NextResponse.json(
      { error: "Not an admin password account." },
      { status: 400 }
    );
  }

  if (!password) {
    return NextResponse.json(
      { error: "Please enter the admin password." },
      { status: 400 }
    );
  }

  // Ensure the default admin user exists in Better Auth before signing in
  const [existing] = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(eq(user.email, DEFAULT_ADMIN_EMAIL))
    .limit(1);

  if (!existing) {
    // Only bootstrap when the password matches the configured default admin password
    if (password !== DEFAULT_ADMIN_PASSWORD) {
      return NextResponse.json(
        { error: "Invalid admin password." },
        { status: 401 }
      );
    }

    await auth.api.signUpEmail({
      body: {
        email: DEFAULT_ADMIN_EMAIL,
        password: DEFAULT_ADMIN_PASSWORD,
        name: "Dream Body Admin",
      },
    });
  }

  // Always guarantee admin role & completed onboarding on the default admin account
  await db
    .update(user)
    .set({
      role: "admin",
      onboardingCompleted: true,
      emailVerified: true,
      updatedAt: new Date(),
    })
    .where(eq(user.email, DEFAULT_ADMIN_EMAIL));

  return NextResponse.json({ ok: true });
}
