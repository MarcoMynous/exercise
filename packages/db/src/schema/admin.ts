import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { progressMetrics } from "./onboarding";

export interface StoredRecipeStep {
  title: string;
  instruction: string;
  timerMinutes?: number;
}

export const recipes = pgTable("recipes", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  prepMinutes: integer("prep_minutes").notNull().default(10),
  cookMinutes: integer("cook_minutes").notNull().default(0),
  servings: integer("servings").notNull().default(1),
  calories: integer("calories").notNull().default(0),
  proteinG: integer("protein_g").notNull().default(0),
  carbsG: integer("carbs_g").notNull().default(0),
  fatG: integer("fat_g").notNull().default(0),
  description: text("description").notNull(),
  access: text("access").notNull().default("locked"), // 'free' | 'locked'
  priceNgn: integer("price_ngn").notNull().default(3000),
  status: text("status").notNull().default("published"), // 'draft' | 'published' | 'archived'
  includedInFullCookbook: boolean("included_in_full_cookbook")
    .notNull()
    .default(true),
  image: text("image").notNull().default("/images/landing/cookbook-meal.jpg"),
  ingredients: jsonb("ingredients").$type<string[]>().notNull().default([]),
  steps: jsonb("steps").$type<StoredRecipeStep[]>().notNull().default([]),
  coachNote: text("coach_note").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  productType: text("product_type").notNull(), // 'personal_coaching' | 'dream_body_program' | 'cookbook_full' | 'single_recipe' | 'bundle'
  productName: text("product_name").notNull(),
  amountNgn: integer("amount_ngn").notNull(),
  feeNgn: integer("fee_ngn").notNull().default(0),
  status: text("status").notNull().default("successful"), // 'successful' | 'pending' | 'failed' | 'refunded'
  provider: text("provider").notNull().default("paystack"),
  providerRef: text("provider_ref").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const checkInReviews = pgTable("check_in_reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  metricId: uuid("metric_id")
    .notNull()
    .unique()
    .references(() => progressMetrics.id, { onDelete: "cascade" }),
  coachId: text("coach_id").references(() => user.id, { onDelete: "set null" }),
  feedback: text("feedback").notNull().default(""),
  nextSteps: text("next_steps").notNull().default(""),
  status: text("status").notNull().default("published"), // 'draft' | 'published'
  reviewedAt: timestamp("reviewed_at").notNull().defaultNow(),
});

export const memberNotes = pgTable("member_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  authorId: text("author_id").references(() => user.id, {
    onDelete: "set null",
  }),
  authorName: text("author_name").notNull().default("Coach"),
  note: text("note").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const adminMessages = pgTable("admin_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  recipientUserId: text("recipient_user_id").references(() => user.id, {
    onDelete: "set null",
  }),
  recipientLabel: text("recipient_label").notNull(),
  channel: text("channel").notNull(), // 'email' | 'whatsapp' | 'both'
  templateKey: text("template_key").notNull().default("custom"),
  subject: text("subject").notNull().default(""),
  body: text("body").notNull(),
  status: text("status").notNull().default("sent"), // 'queued' | 'sent' | 'delivered' | 'failed'
  sentBy: text("sent_by").notNull().default("Admin"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const automationRules = pgTable("automation_rules", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  triggerKey: text("trigger_key").notNull(),
  audience: text("audience").notNull(),
  channel: text("channel").notNull(),
  scheduleLabel: text("schedule_label").notNull(),
  templateBody: text("template_body").notNull(),
  stopOnComplete: boolean("stop_on_complete").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  assetType: text("asset_type").notNull(), // 'video' | 'image'
  folder: text("folder").notNull(),
  url: text("url").notNull().unique(),
  sizeKb: integer("size_kb").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
  actorEmail: text("actor_email").notNull(),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull().default(""),
  details: text("details").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const businessSettings = pgTable("business_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
