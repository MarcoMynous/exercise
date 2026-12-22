import { notFound } from "next/navigation";
import { getWorkoutById } from "@/lib/member-data";
import { WorkoutPlayer } from "@/components/member/training/WorkoutPlayer";

export default async function WorkoutPlayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const workout = getWorkoutById(id);

  if (!workout || workout.status === "rest") {
    notFound();
  }

  return <WorkoutPlayer workout={workout} />;
}
