# Fitness Platform — Project Brief

## Product Summary

A mobile-first, paid fitness platform for a creator-led training and nutrition business. Social traffic drives visitors to a premium landing page, Paystack checkout creates paid access, and a magic-link sign-in takes each customer into onboarding or their member dashboard.

The product has two connected surfaces:

- **Member App:** Home, Training, Cookbook, Progress, Profile.
- **Admin App:** Overview, Users, Payments, Training, Cookbook, Activity, Settings.

The member experience should feel **personal, editorial, and calm** (luxury wellness). The admin experience should be **operational, searchable, and efficient**.

---

## Target Users

- **Prospective Customer:** Discovers the creator through social media and evaluates the offer.
- **Member:** Registers for Personal Coaching, joins a Dream Body Program cohort, unlocks Cookbook recipes (full or individual), or buys a bundle—and consumes content primarily on mobile.
- **Returning Member:** Resumes workouts, submits weekly check-ins, opens unlocked recipes, and tracks progress with minimal friction.
- **Admin / Operator:** Manages customers, cohort slots, entitlements, Paystack payments, training & cookbook content, weekly check-ins, and activity without code.

---

## Business Model & Offerings

The platform monetizes through **Training** (two distinct tracks) and the **Cookbook** (full unlock or à la carte), plus optional bundles. Primary currency is **NGN (`₦`)** via Paystack, stored in minor units with a currency field so additional currencies can be supported later.

### 1. Training

| Track | How It Works | Pricing & Access |
|---|---|---|
| **Personal Coaching** | Members register for personal coaching. Admin assigns workouts/plans per client (or from reusable templates), and clients track progress and submit **weekly check-ins** (metrics, notes, optional photos) for coach review. | Payment depends on the coaching tier/duration selected. Grants `personal_coaching` entitlement. |
| **Dream Body Program** | Time-bound, cohort-based programs with configurable durations (e.g., 2 weeks, 1 month, 8 weeks, 2 months) and **limited slots**. Admin tracks every enrolled participant per program cohort. | Each program has its own price and slot cap. Payment atomically reserves a slot and grants `dream_body_program` entitlement for that cohort. |

### 2. Cookbook (~50 Recipes)

| Access Tier | Entitlement | Member Experience |
|---|---|---|
| **Free Preview** | Default (2–3 free recipes) | All signed-in members can view and cook the free recipes immediately. |
| **Single Recipe (À la carte)** | `single_recipe` (`target_id = recipe.id`) | Locked recipes display their individual price (e.g., `₦3,000`) right on the dashboard. Paying unlocks that specific recipe permanently. |
| **Full Cookbook** | `cookbook_full` | One-time purchase unlocking all recipes in the cookbook (~50+ recipes). |

### 3. Bundles

- **Training + Cookbook Bundle:** Combines a training offer (Personal Coaching or a Dream Body Program) with `cookbook_full` at a bundled price.

> **Separation of Payment & Publication:** Payment creates or updates entitlements. Content publication is separate from payment: an admin can draft, publish, update, archive, or remove workouts, programs, and recipes while access rules determine who can view them.

---

## Content Formats (v1)

- **Training Workouts:**
  - Structured multi-week programs (organized by weeks and days) as well as standalone workouts.
  - Short exercise demo videos/loops (hosted on Cloudflare R2) paired with sets, reps, rest timers, and creator coaching notes.
  - Weekly check-in logs for Personal Coaching and lightweight completion/metrics tracking in Progress.
- **Cookbook Recipes:**
  - Editorial recipe photography, ingredients list, step-by-step instructions, prep/cook time, and macros/calories.
  - Clear visual states for **Free**, **Unlocked**, and **Locked (with price & instant Paystack unlock CTA)**.

---

## Product Principles

1. **Creator-led, not generic SaaS:** The trainer’s voice, photography, and method are visible throughout.
2. **Simple access:** A member should always understand what they own, what is locked, and what to do next.
3. **Content first:** Workouts and recipes are structured for repeat use, not just one-time reading.
4. **Operational clarity:** Admins can answer “who has access, which program cohort are they in, what did they buy, and who submitted their check-in?” quickly.
5. **Trust by default:** Paystack payments, magic-link authentication, slot limits, and personal data are handled with clear states and safe defaults.

---

## Confirmed Technical Stack

- **Monorepo:** Turborepo + `pnpm` workspaces (`apps/web` + shared packages `db`, `ui`, `payments`, `email`, `storage`).
- **Web App:** Next.js (App Router) with route groups for Landing, Member App, and Admin App.
- **Styling:** Tailwind CSS implementing the Burgundy & Cream luxury wellness design system (see [design/design.md](../design/design.md)).
- **Database & ORM:** PostgreSQL with Drizzle ORM (see [data-model.md](./data-model.md)).
- **Authentication & Email:** Better Auth (Magic Link + Admin roles) with Nodemailer for transactional & auth emails.
- **Payments:** Paystack (NGN primary, signed webhooks + callback verification).
- **Media Storage:** Cloudflare R2 for demo videos, recipe photography, and private coaching check-in photos.
