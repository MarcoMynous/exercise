import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "@atelier/db";
import { db, user } from "@atelier/db";
import { auth } from "@/lib/auth";
import { MemberShell } from "@/components/member/MemberShell";

export default async function MemberAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const [dbUser] = await db
    .select({
      name: user.name,
      email: user.email,
    })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);

  const fullName = dbUser?.name?.trim() || session.user.email.split("@")[0] || "Member";
  const firstName = fullName.split(" ")[0] || "Member";

  return (
    <MemberShell
      firstName={firstName}
      fullName={fullName}
      email={dbUser?.email ?? session.user.email}
    >
      {children}
    </MemberShell>
  );
}
