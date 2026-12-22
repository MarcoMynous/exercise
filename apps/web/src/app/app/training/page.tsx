import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getMemberTrainingState } from "@/lib/training-queries";
import { TrainingHub } from "@/components/member/training/TrainingHub";

export default async function TrainingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const state = await getMemberTrainingState(session.user.id);

  return <TrainingHub initialState={state} />;
}
