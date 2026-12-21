# Fitness Platform — User Flows (`user-flows.md`)

This document maps the core end-to-end journeys across the **Public Landing**, **Member App**, and **Admin App**.

---

## 1. Public Landing → Paystack Checkout → Magic-Link Sign-In

1. **Discovery:** Prospective customer arrives from social media on the editorial landing page (`/`).
2. **Offer Selection:** Visitor chooses an offer:
   - **Personal Coaching** (selects available tier/block)
   - **Dream Body Program** (views active cohort duration, start date, and live remaining slots; blocked with waitlist/sold-out state if `enrolled >= max_slots`)
   - **Full Cookbook** (one-time purchase for all ~50 recipes)
   - **Bundle** (Training + Full Cookbook)
3. **Email & Paystack Checkout:**
   - Visitor enters their **email** (and optional name).
   - Backend validates availability (for Dream Body cohorts, checks slot capacity) and initializes a **Paystack transaction** with metadata (`email`, `offerType`, `targetId`, `userId` if existing).
   - User completes payment via Paystack.
4. **Fulfillment & Sign-In:**
   - Paystack sends a `charge.success` webhook (and callback verification runs on return).
   - Backend idempotently records the payment, creates the user account if new, reserves the cohort slot (if Dream Body), and grants the corresponding entitlement(s).
   - Backend triggers a **Better Auth Magic Link** via **Nodemailer** to the purchase email + sends a branded payment receipt.
5. **Onboarding / Dashboard Entry:**
   - User clicks the magic link → authenticated session created.
   - **First-time member:** Routed to lightweight onboarding (confirm name, primary goal, optional starting metrics) → lands on Member Home (`/app`).
   - **Returning member:** Routed directly to Member Home (`/app`) with new access immediately active.

---

## 2. Member App Flows (Mobile-First)

### A. Home (`/app`)
- Greets the member personally.
- Surfaces the single most relevant next action:
  - **Continue Today's Workout** (from Personal Coaching or active Dream Body cohort).
  - **Weekly Check-In Due** banner (if enrolled in Personal Coaching and this week's check-in is unsubmitted).
  - **Quick Cookbook Preview** (free/unlocked recipes or featured recipe).

### B. Training (`/app/training`)
- **Personal Coaching View:**
  - Displays the workouts/plan assigned to this client by the admin (organized by weeks/days or standalone sessions).
  - Tapping a workout opens the **Exercise Player** (looping short demo video from Cloudflare R2, sets × reps, rest timer, coaching notes, and mark-complete controls).
- **Dream Body Program View:**
  - Active enrolled cohort shows week/day schedule and completion progress bar.
  - Other open cohorts appear in an "Available Programs" section with live slot counts (`e.g., 4 of 20 slots left`) and one-tap Paystack enrollment.
- **No Training Access:**
  - Shows a calm editorial overview of Personal Coaching and active Dream Body cohorts with clear upgrade CTAs.

### C. Cookbook (`/app/cookbook`)
- Displays all published recipes (~50+) with filters (Meal Type, Prep Time, Free / Unlocked / Locked).
- **Free Recipes (2–3):** Immediately accessible to any signed-in member.
- **Unlocked Recipes:** Accessible if member holds `cookbook_full` OR `recipe:<recipeId>`. Opens full view with photo, ingredients, step-by-step instructions, prep time, and macros/calories.
- **Locked Recipes (À la carte):**
  - Displays photo with subtle warm overlay, recipe title, prep time, and macros.
  - Primary CTA: **`Unlock · ₦3,000`** (initializes Paystack single-recipe checkout → unlocks immediately on verification).
  - Secondary CTA: **`Unlock Full Cookbook`** (one-time purchase for all recipes).

### D. Progress & Weekly Check-Ins (`/app/progress`)
- **Workout History:** Lightweight log of completed workouts and weekly consistency.
- **Personal Metrics:** Member can log weight, measurements, and personal notes over time.
- **Weekly Check-In (Personal Coaching):**
  - Structured weekly submission: adherence/energy reflection, current metrics, notes for coach, and optional progress photos (uploaded to Cloudflare R2).
  - Displays status (`Due`, `Submitted`, `Reviewed`) and coach feedback once reviewed.

### E. Profile (`/app/profile`)
- Account details (email, name).
- **My Access:** Clear list of active entitlements (e.g., *Personal Coaching — Active*, *Dream Body 8-Week Cohort — Enrolled*, *Full Cookbook*, or *3 Unlocked Recipes*).
- Payment history (Paystack references, dates, amounts).
- Sign out.

---

## 3. Admin App Flows (Desktop-First)

All `/admin/*` routes are protected by Better Auth `admin` role verification.

### A. Overview (`/admin`)
- High-level KPIs: Active Members, Cohort Fill Rates, Total Revenue (NGN), Pending Weekly Check-Ins.
- Recent activity feed (new purchases, check-in submissions, cohort enrollments).

### B. Users (`/admin/users`)
- Searchable/filterable table by email, name, and entitlement type.
- User detail drawer/page:
  - View owned entitlements, payment history, cohort enrollments, and coaching check-ins.
  - **Manual Entitlement Override:** Grant or revoke `personal_coaching`, `cookbook_full`, `program:<id>`, or `recipe:<id>` with an audit log entry.

### C. Payments (`/admin/payments`)
- Complete Paystack transaction ledger (Reference, Customer Email, Item Purchased, Amount in NGN, Status, Webhook Sync Timestamp).
- Filter by status (`success`, `pending`, `failed`) or product type.

### D. Training (`/admin/training`)
- **Workout & Program Library:** Create/edit reusable workout templates and multi-week programs with exercise demo video uploads (R2), sets, reps, rest, and coaching notes. Publish, draft, or archive independently of payments.
- **Personal Coaching:**
  - View coaching roster.
  - Assign a workout plan (from templates or customized) to an individual client.
  - Review incoming **Weekly Check-Ins** (metrics, notes, optional photos) and leave coach feedback.
- **Dream Body Programs (Cohorts):**
  - Create a cohort: name, duration (e.g., 2 weeks, 8 weeks, 2 months), start/end dates, price (NGN), and **slot limit (`max_slots`)**.
  - View enrolled roster per cohort and track member workout completion.

### E. Cookbook (`/admin/cookbook`)
- Create/edit recipes: title, cover image (R2), meal category, prep/cook time, calories/macros, ingredients, step-by-step instructions.
- Toggle **Free Preview** vs. **Paid**, set individual à la carte price (e.g., `₦3,000`), and control publication state (`draft`, `published`, `archived`).

### F. Activity (`/admin/activity`)
- Chronological, filterable audit log of key events: Paystack webhooks, entitlement grants/revocations, magic-link sign-ins, check-in submissions, and admin content changes.

### G. Settings (`/admin/settings`)
- Brand/creator details, default Full Cookbook price, bundle pricing rules, Paystack connection status, and admin user management.
