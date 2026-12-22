import { notFound } from "next/navigation";
import { getWorkoutById } from "@/lib/member-data";
import { getProgramWorkoutByIdOrSlug } from "@/lib/training-queries";
import { WorkoutOverview } from "@/components/member/training/WorkoutOverview";

export default async function WorkoutOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dbWorkout = await getProgramWorkoutByIdOrSlug(id);

  if (dbWorkout && !dbWorkout.isRestDay) {
    return (
      <WorkoutOverview
        workout={{
          id: dbWorkout.id,
          dayNumber: dbWorkout.dayNumber,
          weekNumber: dbWorkout.weekNumber,
          title: dbWorkout.title,
          durationMinutes: dbWorkout.durationMinutes,
          difficulty: dbWorkout.difficulty,
          equipment: dbWorkout.equipment,
          status: "up_next",
          image: dbWorkout.figureImage,
          description: dbWorkout.description,
          exercises: dbWorkout.exercises,
        }}
        videoUrl={dbWorkout.videoUrl}
      />
    );
  }

  const fallback = getWorkoutById(id);
  if (!fallback || fallback.status === "rest") {
    notFound();
  }

  return (
    <WorkoutOverview
      workout={fallback}
      videoUrl="/videos/training/8-week-dream-body.mp4"
    />
  );
}
