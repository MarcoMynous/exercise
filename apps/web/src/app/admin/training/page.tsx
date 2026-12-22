import {
  asc,
  db,
  desc,
  mediaAssets,
  programEnrollments,
  programWorkouts,
  trainingPrograms,
} from "@atelier/db";
import { AdminTrainingManager } from "@/components/admin/AdminTrainingManager";

export default async function AdminTrainingPage() {
  const [programs, enrollments, workouts, assets] = await Promise.all([
    db.select().from(trainingPrograms).orderBy(asc(trainingPrograms.sortOrder)),
    db.select({ programId: programEnrollments.programId }).from(programEnrollments),
    db
      .select()
      .from(programWorkouts)
      .orderBy(asc(programWorkouts.weekNumber), asc(programWorkouts.dayNumber)),
    db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt)),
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
      workouts={workouts.map((w) => ({
        id: w.id,
        programId: w.programId,
        programTitle: progTitleMap.get(w.programId) || "Program",
        weekNumber: w.weekNumber,
        dayNumber: w.dayNumber,
        title: w.title,
        durationMinutes: w.durationMinutes,
        difficulty: w.difficulty,
        equipment: w.equipment,
        isRestDay: w.isRestDay,
        description: w.description,
        videoUrl: w.videoUrl,
        figureImage: w.figureImage,
        exercises: w.exercises ?? [],
      }))}
      mediaOptions={assets.map((a) => ({
        id: a.id,
        title: a.title,
        assetType: a.assetType === "video" ? "video" : "image",
        url: a.url,
      }))}
    />
  );
}
