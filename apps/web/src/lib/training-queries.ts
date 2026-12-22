import {
  asc,
  db,
  eq,
  inArray,
  memberProfiles,
  programEnrollments,
  programWorkouts,
  trainingPrograms,
  workoutCompletions,
  type StoredExercise,
} from "@atelier/db";

export interface TrainingProgramDTO {
  id: string;
  slug: string;
  title: string;
  category: "dream_body" | "personal_coaching";
  durationLabel: string;
  durationWeeks: number;
  priceNgn: number;
  isFree: boolean;
  isTestUnlocked: boolean;
  description: string;
  introVideoUrl: string;
  introSummary: string;
  coverImage: string;
}

export interface ProgramWorkoutDTO {
  id: string;
  programId: string;
  slug: string;
  weekNumber: number;
  dayNumber: number;
  title: string;
  durationMinutes: number;
  difficulty: string;
  equipment: string;
  isRestDay: boolean;
  description: string;
  videoUrl: string;
  figureImage: string;
  exercises: StoredExercise[];
}

export interface EnrollmentDTO {
  id: string;
  programId: string;
  status: string;
  introVideoWatched: boolean;
  enrolledAt: string;
}

export interface MemberTrainingState {
  programs: TrainingProgramDTO[];
  enrollments: EnrollmentDTO[];
  workoutsByProgram: Record<string, ProgramWorkoutDTO[]>;
  completedWorkoutIds: string[];
  plannedDaysPerWeek: number;
  fitnessGoal: string | null;
}

export function frequencyToPlannedDays(freq?: string | null): number {
  switch (freq) {
    case "2_days":
      return 2;
    case "3_days":
      return 3;
    case "4_days":
      return 4;
    case "5_plus":
      return 4; // 4 active sessions per week + 1 rest day
    default:
      return 4;
  }
}

export async function getMemberTrainingState(
  userId: string
): Promise<MemberTrainingState> {
  const [programs, enrollments, completions, [profile]] = await Promise.all([
    db
      .select()
      .from(trainingPrograms)
      .orderBy(asc(trainingPrograms.sortOrder)),
    db
      .select()
      .from(programEnrollments)
      .where(eq(programEnrollments.userId, userId)),
    db
      .select({ workoutId: workoutCompletions.workoutId })
      .from(workoutCompletions)
      .where(eq(workoutCompletions.userId, userId)),
    db
      .select({
        trainingFrequency: memberProfiles.trainingFrequency,
        fitnessGoal: memberProfiles.fitnessGoal,
      })
      .from(memberProfiles)
      .where(eq(memberProfiles.userId, userId))
      .limit(1),
  ]);

  const enrolledProgramIds = enrollments.map((e) => e.programId);
  const workoutsByProgram: Record<string, ProgramWorkoutDTO[]> = {};

  if (enrolledProgramIds.length > 0) {
    const workouts = await db
      .select()
      .from(programWorkouts)
      .where(inArray(programWorkouts.programId, enrolledProgramIds))
      .orderBy(asc(programWorkouts.weekNumber), asc(programWorkouts.dayNumber));

    for (const w of workouts) {
      const list = workoutsByProgram[w.programId] ?? [];
      list.push({
        id: w.id,
        programId: w.programId,
        slug: w.slug,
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
      });
      workoutsByProgram[w.programId] = list;
    }
  }

  return {
    programs: programs.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      category:
        p.category === "personal_coaching" ? "personal_coaching" : "dream_body",
      durationLabel: p.durationLabel,
      durationWeeks: p.durationWeeks,
      priceNgn: p.priceNgn,
      isFree: p.isFree,
      isTestUnlocked: p.isTestUnlocked,
      description: p.description,
      introVideoUrl: p.introVideoUrl,
      introSummary: p.introSummary,
      coverImage: p.coverImage,
    })),
    enrollments: enrollments.map((e) => ({
      id: e.id,
      programId: e.programId,
      status: e.status,
      introVideoWatched: e.introVideoWatched,
      enrolledAt: e.enrolledAt.toISOString(),
    })),
    workoutsByProgram,
    completedWorkoutIds: completions.map((c) => c.workoutId),
    plannedDaysPerWeek: frequencyToPlannedDays(profile?.trainingFrequency),
    fitnessGoal: profile?.fitnessGoal ?? null,
  };
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getProgramWorkoutByIdOrSlug(
  idOrSlug: string
): Promise<ProgramWorkoutDTO | null> {
  const rows = UUID_REGEX.test(idOrSlug)
    ? await db
        .select()
        .from(programWorkouts)
        .where(eq(programWorkouts.id, idOrSlug))
        .limit(1)
    : await db
        .select()
        .from(programWorkouts)
        .where(eq(programWorkouts.slug, idOrSlug))
        .limit(1);

  const w = rows[0];
  if (!w) return null;

  return {
    id: w.id,
    programId: w.programId,
    slug: w.slug,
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
  };
}
