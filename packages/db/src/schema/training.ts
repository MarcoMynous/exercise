import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export interface StoredExercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  coachingNote: string;
  image: string;
}

export const trainingPrograms = pgTable("training_programs", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  category: text("category").notNull(), // 'dream_body' | 'personal_coaching'
  durationLabel: text("duration_label").notNull(),
  durationWeeks: integer("duration_weeks").notNull(),
  priceNgn: integer("price_ngn").notNull().default(0),
  isFree: boolean("is_free").notNull().default(false),
  isTestUnlocked: boolean("is_test_unlocked").notNull().default(true),
  description: text("description").notNull(),
  introVideoUrl: text("intro_video_url").notNull(),
  introSummary: text("intro_summary").notNull(),
  coverImage: text("cover_image").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const programWorkouts = pgTable(
  "program_workouts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    programId: uuid("program_id")
      .notNull()
      .references(() => trainingPrograms.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    weekNumber: integer("week_number").notNull(),
    dayNumber: integer("day_number").notNull(),
    title: text("title").notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(30),
    difficulty: text("difficulty").notNull().default("All Levels"),
    equipment: text("equipment").notNull().default("Dumbbells, mat"),
    isRestDay: boolean("is_rest_day").notNull().default(false),
    description: text("description").notNull(),
    videoUrl: text("video_url").notNull(),
    figureImage: text("figure_image").notNull(),
    exercises: jsonb("exercises").$type<StoredExercise[]>().notNull().default([]),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("program_workouts_program_week_day_idx").on(
      table.programId,
      table.weekNumber,
      table.dayNumber
    ),
  ]
);

export const programEnrollments = pgTable(
  "program_enrollments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    programId: uuid("program_id")
      .notNull()
      .references(() => trainingPrograms.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("active"), // 'active' | 'completed' | 'paused'
    introVideoWatched: boolean("intro_video_watched").notNull().default(false),
    enrolledAt: timestamp("enrolled_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("program_enrollments_user_program_idx").on(
      table.userId,
      table.programId
    ),
  ]
);

export const workoutCompletions = pgTable(
  "workout_completions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    programId: uuid("program_id")
      .notNull()
      .references(() => trainingPrograms.id, { onDelete: "cascade" }),
    workoutId: uuid("workout_id")
      .notNull()
      .references(() => programWorkouts.id, { onDelete: "cascade" }),
    weekNumber: integer("week_number").notNull(),
    dayNumber: integer("day_number").notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(0),
    completedAt: timestamp("completed_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("workout_completions_user_workout_idx").on(
      table.userId,
      table.workoutId
    ),
  ]
);
