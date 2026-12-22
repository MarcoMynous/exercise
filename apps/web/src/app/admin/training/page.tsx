import {
  asc,
  db,
  programEnrollments,
  programWorkouts,
  trainingPrograms,
} from "@atelier/db";
import { AdminTrainingManager } from "@/components/admin/AdminTrainingManager";

export default async function AdminTrainingPage() {
  const [programs, enrollments, workouts] = await Promise.all([
    db.select().from(trainingPrograms).orderBy(asc(trainingPrograms.sortOrder)),
    db.select({ programId: programEnrollments.programId }).from(programEnrollments),
    db
      .select()
      .from(programWorkouts)
      .orderBy(asc(programWorkouts.weekNumber), asc(programWorkouts.dayNumber)),
  ]);

  const progTitleMap = new Map(programs.map((p) => [p.id, p.title]));

  return (
    <AdminTrainingManager
      programs={programs.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        category: p.category,
        durationLabel: p.durationLabel,
        durationWeeks: p.durationWeeks,
        priceNgn: p.priceNgn,
        isFree: p.isFree,
        isTestUnlocked: p.isTestUnlocked,
        description: p.description,
        introVideoUrl: p.introVideoUrl,
        coverImage: p.coverImage,
        enrolledCount: enrollments.filter((e) => e.programId === p.id).length,
        workoutCount: workouts.filter((w) => w.programId === p.id).length,
      }))}
      workouts={workouts
        .filter((w) => !w.isRestDay)
        .map((w) => ({
          id: w.id,
          programTitle: progTitleMap.get(w.programId) || "Program",
          weekNumber: w.weekNumber,
          dayNumber: w.dayNumber,
          title: w.title,
          durationMinutes: w.durationMinutes,
          exerciseCount: (w.exercises ?? []).length,
          figureImage: w.figureImage,
        }))}
    />
  );
}
