import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const entitlements = pgTable("entitlements", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // 'personal_coaching' | 'dream_body_program' | 'cookbook_full' | 'single_recipe'
  targetId: text("target_id"),
  status: text("status").notNull().default("active"), // 'active' | 'expired' | 'revoked'
  source: text("source").notNull().default("paystack"), // 'paystack' | 'admin_grant'
  startsAt: timestamp("starts_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const memberProfiles = pgTable("member_profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  fitnessGoal: text("fitness_goal"),
  focusAreas: jsonb("focus_areas").$type<string[]>().notNull().default([]),
  age: integer("age"),
  gender: text("gender"),
  startingWeightKg: numeric("starting_weight_kg", { precision: 5, scale: 2 }),
  heightCm: numeric("height_cm", { precision: 5, scale: 2 }),
  startingWaistCm: numeric("starting_waist_cm", { precision: 5, scale: 2 }),
  activityLevel: text("activity_level"), // 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active'
  trainingExperience: text("training_experience"), // 'beginner' | 'intermediate' | 'advanced' | 'experienced'
  trainingLocation: text("training_location"), // 'gym' | 'home' | 'both'
  trainingFrequency: text("training_frequency"), // '2_days' | '3_days' | '4_days' | '5_plus'
  injuriesNotes: text("injuries_notes"),
  foodAllergies: text("food_allergies"),
  locationCountry: text("location_country"),
  cuisinePreference: text("cuisine_preference"),
  dietaryPreference: text("dietary_preference"),
  startingPhotoKey: text("starting_photo_key"),
  whatsappNumber: text("whatsapp_number"),
  whatsappOptIn: boolean("whatsapp_opt_in").notNull().default(false),
  emailRemindersOptIn: boolean("email_reminders_opt_in").notNull().default(false),
  lastCompletedStep: integer("last_completed_step").notNull().default(0),
  programStartDate: timestamp("program_start_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const progressMetrics = pgTable("progress_metrics", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  weekNumber: integer("week_number").notNull().default(0), // Week 0 = starting baseline from onboarding
  weightKg: numeric("weight_kg", { precision: 5, scale: 2 }),
  waistCm: numeric("waist_cm", { precision: 5, scale: 2 }),
  photoKey: text("photo_key"),
  notes: text("notes"),
  recordedAt: timestamp("recorded_at").notNull().defaultNow(),
});
