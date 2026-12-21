# Fitness Platform — Data Model (`data-model.md`)

All tables are modeled for **PostgreSQL** using **Drizzle ORM** in `packages/db`.

### Conventions

- **IDs:** UUID (`uuid().defaultRandom().primaryKey()`) or text IDs compatible with Better Auth.
- **Money:** Always stored as integer minor units (`amount_minor`, e.g., `₦3,000` = `300000` kobo) alongside a `currency` column (default `'NGN'`).
- **Timestamps:** `created_at`, `updated_at` (`timestamp with time zone`).
- **Publication vs. Access:** Content tables have `status` (`draft`, `published`, `archived`), completely decoupled from user `entitlements`.

---

## 1. Identity & Auth (Better Auth + Profile)

- **`users`** (managed by Better Auth + extended fields)
  - `id`, `email` (unique, lowercase), `name`, `role` (`'member' | 'admin'`), `email_verified`
  - `onboarding_completed` (boolean), `primary_goal` (text, nullable)
  - `created_at`, `updated_at`
- **`sessions`**, **`accounts`**, **`verifications`**
  - Standard Better Auth tables for magic-link tokens and active sessions.

---

## 2. Payments & Entitlements

- **`payments`**
  - `id`, `user_id` (nullable until fulfilled, FK → `users.id`), `email`
  - `provider` (`'paystack'`), `reference` (unique Paystack reference)
  - `offer_type` (`'personal_coaching' | 'dream_body_program' | 'cookbook_full' | 'single_recipe' | 'bundle'`)
  - `target_id` (UUID of program, recipe, or bundle, nullable)
  - `amount_minor` (integer), `currency` (text, default `'NGN'`)
  - `status` (`'pending' | 'succeeded' | 'failed' | 'refunded'`)
  - `raw_payload` (jsonb — Paystack webhook/verify snapshot)
  - `paid_at`, `created_at`
- **`entitlements`**
  - `id`, `user_id` (FK → `users.id`)
  - `type` (`'personal_coaching' | 'dream_body_program' | 'cookbook_full' | 'single_recipe'`)
  - `target_id` (nullable — holds `program_id` for Dream Body or `recipe_id` for Single Recipe)
  - `status` (`'active' | 'expired' | 'revoked'`)
  - `source` (`'paystack' | 'admin_grant'`)
  - `payment_id` (nullable, FK → `payments.id`)
  - `starts_at`, `expires_at` (nullable for lifetime access)
  - `created_at`, `updated_at`
  - *Unique index* on `(user_id, type, target_id)` for active entitlements to prevent duplicates.

---

## 3. Training: Programs, Cohorts, Workouts & Exercises

- **`training_programs`** (covers both reusable Personal Coaching templates and Dream Body Program cohorts)
  - `id`, `slug` (unique), `title`, `description`, `cover_image_url`
  - `kind` (`'dream_body_cohort' | 'coaching_template' | 'standalone_collection'`)
  - `duration_label` (e.g., `'2 Weeks'`, `'8 Weeks'`, `'2 Months'`), `duration_weeks` (integer)
  - `status` (`'draft' | 'published' | 'archived'`)
  - **Cohort-specific fields (for `dream_body_cohort`):**
    - `starts_at`, `ends_at`
    - `max_slots` (integer, nullable)
    - `enrolled_count` (integer, default `0` — updated atomically on enrollment)
    - `price_minor` (integer), `currency` (default `'NGN'`)
    - `enrollment_open` (boolean)
  - `created_at`, `updated_at`

- **`workouts`**
  - `id`, `program_id` (nullable, FK → `training_programs.id` — null for standalone workouts)
  - `title`, `summary`, `week_number` (nullable), `day_number` (nullable), `sort_order`
  - `estimated_minutes` (integer), `status` (`'draft' | 'published' | 'archived'`)
  - `created_at`, `updated_at`

- **`workout_exercises`**
  - `id`, `workout_id` (FK → `workouts.id`, cascade delete)
  - `sort_order`, `name`
  - `sets` (integer), `reps` (text, e.g. `'10–12'` or `'45 sec'`), `rest_seconds` (integer)
  - `coaching_notes` (text)
  - `demo_video_url` (text — Cloudflare R2 key/URL), `thumbnail_url` (text)

- **`cohort_enrollments`** (tracks every Dream Body participant)
  - `id`, `program_id` (FK → `training_programs.id`), `user_id` (FK → `users.id`)
  - `payment_id` (nullable, FK → `payments.id`)
  - `status` (`'active' | 'completed' | 'removed'`)
  - `enrolled_at`
  - *Unique index* on `(program_id, user_id)`.

- **`coaching_assignments`** (Personal Coaching: admin assigns plans/workouts to a client)
  - `id`, `user_id` (FK → `users.id`)
  - `program_id` (nullable, FK → `training_programs.id`), `workout_id` (nullable, FK → `workouts.id`)
  - `coach_notes` (text), `assigned_by` (FK → `users.id`)
  - `active` (boolean, default `true`), `assigned_at`

---

## 4. Progress & Weekly Check-Ins

- **`workout_completions`**
  - `id`, `user_id` (FK → `users.id`), `workout_id` (FK → `workouts.id`)
  - `completed_at`, `notes` (text, nullable)

- **`progress_metrics`** (lightweight personal metrics)
  - `id`, `user_id` (FK → `users.id`)
  - `recorded_at`, `weight_kg` (numeric, nullable), `waist_cm` (numeric, nullable), `notes` (text, nullable)

- **`weekly_check_ins`** (Personal Coaching weekly check-ins)
  - `id`, `user_id` (FK → `users.id`)
  - `week_start_date` (date)
  - `adherence_score` (integer 1–5, nullable), `energy_level` (integer 1–5, nullable)
  - `weight_kg` (numeric, nullable), `member_notes` (text)
  - `photo_keys` (jsonb — array of private Cloudflare R2 object keys)
  - `status` (`'submitted' | 'reviewed'`)
  - `coach_feedback` (text, nullable), `reviewed_by` (nullable, FK → `users.id`), `reviewed_at`
  - `created_at`

---

## 5. Cookbook & Recipes

- **`recipes`**
  - `id`, `slug` (unique), `title`, `subtitle`, `cover_image_url` (Cloudflare R2)
  - `meal_type` (`'breakfast' | 'lunch' | 'dinner' | 'snack' | 'smoothie'`)
  - `prep_minutes` (integer), `cook_minutes` (integer), `servings` (integer)
  - `calories` (integer), `protein_g` (integer), `carbs_g` (integer), `fat_g` (integer)
  - `ingredients` (jsonb — structured array `{ item, amount, unit }`)
  - `instructions` (jsonb — ordered array of steps)
  - `is_free` (boolean, default `false` — 2–3 recipes marked `true`)
  - `price_minor` (integer — e.g., `300000` for `₦3,000` à la carte unlock)
  - `currency` (text, default `'NGN'`)
  - `status` (`'draft' | 'published' | 'archived'`)
  - `created_at`, `updated_at`

---

## 6. Operations & Settings

- **`activity_logs`**
  - `id`, `actor_user_id` (nullable, FK → `users.id`), `subject_user_id` (nullable, FK → `users.id`)
  - `event_type` (e.g., `'payment.succeeded'`, `'entitlement.granted'`, `'cohort.enrolled'`, `'checkin.submitted'`, `'recipe.published'`)
  - `metadata` (jsonb), `created_at`

- **`platform_settings`** (singleton or key-value config table)
  - `key` (primary key — e.g., `'full_cookbook_price_minor'`, `'coaching_plans'`, `'brand_profile'`)
  - `value` (jsonb), `updated_at`

---

## Entity Relationship Summary

```mermaid
erDiagram
    users ||--o{ payments : makes
    users ||--o{ entitlements : owns
    payments ||--o{ entitlements : grants
    users ||--o{ cohort_enrollments : joins
    training_programs ||--o{ cohort_enrollments : tracks
    training_programs ||--o{ workouts : contains
    workouts ||--o{ workout_exercises : includes
    users ||--o{ coaching_assignments : receives
    users ||--o{ weekly_check_ins : submits
    users ||--o{ workout_completions : logs
    users ||--o{ progress_metrics : tracks
    recipes ||--o{ entitlements : unlocked_by
```
