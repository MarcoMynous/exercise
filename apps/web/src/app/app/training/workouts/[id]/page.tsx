import { notFound } from "next/navigation";
import { getWorkoutById } from "@/lib/member-data";
import { WorkoutOverview } from "@/components/member/training/WorkoutOverview";

export default async function WorkoutOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const workout = getWorkoutById(id);

  if (!workout || workout.status === "rest") {
    notFound();
  }

  return <WorkoutOverview workout={workout} />;
}
