import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export interface MealPlanItem {
  mealType: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  title: string;
  portion: string;
  calories: number;
  proteinGrams: number;
  prepNote: string;
  cookbookSlug?: string | null;
  cookbookTitle?: string | null;
  cookbookPriceNgn?: number | null;
}

export interface MealPlanDay {
  day: string;
  focus: string;
  meals: MealPlanItem[];
}

export interface GroceryCategory {
  category: string;
  items: {
    name: string;
    quantity: string;
  }[];
}

export const coachingMealPlans = pgTable("coaching_meal_plans", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  source: text("source").notNull().default("smart_fallback"), // 'gemini_ai' | 'smart_fallback'
  locationCountry: text("location_country"),
  cuisinePreference: text("cuisine_preference"),
  dailyCalorieTarget: integer("daily_calorie_target").notNull().default(1650),
  dailyProteinGrams: integer("daily_protein_grams").notNull().default(115),
  planSummary: text("plan_summary").notNull(),
  days: jsonb("days").$type<MealPlanDay[]>().notNull().default([]),
  groceryList: jsonb("grocery_list")
    .$type<GroceryCategory[]>()
    .notNull()
    .default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const coachingExerciseCompletions = pgTable(
  "coaching_exercise_completions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    level: text("level").notNull(), // 'beginner' | 'intermediate' | 'advanced'
    weekNumber: integer("week_number").notNull(),
    dayKey: text("day_key").notNull(), // 'monday' .. 'friday'
    exerciseId: text("exercise_id").notNull(),
    completedAt: timestamp("completed_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("coaching_exercise_completions_unique_idx").on(
      table.userId,
      table.level,
      table.weekNumber,
      table.dayKey,
      table.exerciseId
    ),
  ]
);
