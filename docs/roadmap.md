# Fitness Platform — Implementation Roadmap & Phases (`roadmap.md`)

This roadmap breaks the build into clear, sequential phases. Do not start a later phase until the current phase's exit criteria are verified.

---

## Phase 0 — Monorepo, Design Tokens & Database Foundation

**Goal:** Establish a clean, type-safe workspace and database schema before building product screens.

- Initialize Turborepo + `pnpm` workspace (`apps/web`, `packages/db`, `packages/ui`, `packages/payments`, `packages/email`, `packages/storage`).
- Configure Next.js (App Router), TypeScript, and Tailwind CSS with the Burgundy & Cream tokens from [design/tokens.css](../design/tokens.css).
- Implement the full Drizzle ORM schema in `packages/db` (see [data-model.md](./data-model.md)) and run initial PostgreSQL migrations.
- Create seed data (1 admin account, 1 sample Personal Coaching plan, 1 sample Dream Body cohort with limited slots, 5–6 sample recipes including 2 free + paid at `₦3,000`).

**Exit Criteria:** `pnpm build` passes, Drizzle migrations apply cleanly, and seed script populates a local/dev Postgres database.

---

## Phase 1 — Auth, Landing Page & Paystack Checkout

**Goal:** A prospective customer can land on the site, pay via Paystack, receive a magic link via Nodemailer, and enter the app with verified entitlements.

- Configure **Better Auth** (Drizzle adapter + Magic Link plugin + Admin role plugin) wired to **Nodemailer** (`packages/email`).
- Build the editorial **Public Landing Page** (`/(marketing)`) showcasing Personal Coaching, active Dream Body Program cohorts (with live remaining slots), Cookbook, and Bundle.
- Build **Paystack Checkout** (`packages/payments`):
  - Transaction initialization with NGN minor units (`kobo`) and slot capacity validation.
  - Signed webhook handler (`POST /api/paystack/webhook`) with idempotent fulfillment and atomic cohort slot locking.
  - Callback verification route (`/checkout/callback`) + automatic magic-link email dispatch.
- Build lightweight **Member Onboarding** (confirm name, primary goal, optional starting metrics).

**Exit Criteria:** End-to-end test in Paystack test mode: pay for a Dream Body cohort → slot count increments atomically → entitlement created → magic link delivered → member lands in `/app`.

---

## Phase 2 — Member App (Mobile-First Core Experience)

**Goal:** Members can consume training, unlock/cook recipes, track progress, and submit weekly coaching check-ins on mobile.

- Build the **Member App Shell** (`/(member)/app`) with 5-tab mobile bottom navigation (`Home`, `Training`, `Cookbook`, `Progress`, `Profile`).
- **Home:** Personal greeting, "Continue Today's Workout" card, weekly check-in due banner, quick cookbook access.
- **Training:**
  - Personal Coaching view (admin-assigned workouts/plans).
  - Dream Body Program view (week/day schedule, progress bar, plus open cohorts with remaining slot badges).
  - **Exercise Player** (Cloudflare R2 looping demo video, sets × reps, rest timer, coaching notes, mark complete).
- **Cookbook:**
  - Filterable recipe grid (Free / Unlocked / Locked).
  - Full recipe detail view (ingredients, steps, prep/cook time, macros/calories).
  - Instant Paystack unlock flow for single recipes (e.g., `₦3,000`) and Full Cookbook upgrade.
- **Progress & Profile:**
  - Workout completion log + lightweight personal metrics.
  - Personal Coaching **Weekly Check-In** form (adherence, energy, metrics, notes, optional private R2 photo uploads) + coach feedback view.
  - Profile page showing active entitlements and Paystack payment history.

**Exit Criteria:** All server-side entitlement checks enforced (locked recipes/paid workouts cannot be fetched without access); mobile viewport (`375px–430px`) verified end-to-end.

---

## Phase 3 — Admin App (Operational Control Center)

**Goal:** The creator/operator can run the entire business without touching code or the database.

- Build the role-protected **Admin App Shell** (`/(admin)/admin`) with desktop sidebar navigation.
- **Overview:** KPI cards (Active Members, Cohort Fill Rates, Revenue in NGN, Pending Check-Ins) + recent activity feed.
- **Users:** Searchable directory, entitlement badges, purchase history, and manual grant/revoke with audit logging.
- **Payments:** Paystack ledger with status filters and reference lookup.
- **Training:**
  - Workout & Program builder with direct Cloudflare R2 video/image uploads.
  - **Dream Body Cohort Manager:** Set duration, price, start/end dates, slot cap, and view enrolled roster + completion progress.
  - **Personal Coaching Manager:** Assign plans/workouts to clients, review weekly check-ins (including private R2 photos), and post coach feedback.
- **Cookbook:** Recipe CMS (publish/draft/archive, Free vs. Paid toggle, individual price, macros, ingredients, steps, R2 cover upload).
- **Activity & Settings:** Chronological audit log + global pricing/brand settings.

**Exit Criteria:** Admin can create a new Dream Body cohort, publish a paid recipe, assign a coaching workout, review a check-in, and manually grant/revoke access—all reflected immediately in the Member App.

---

## Phase 4 — Polish, QA & Launch Readiness

**Goal:** Production hardening, edge-case testing, and launch.

- Verify Paystack live-mode webhook security, replay safety, and edge cases (e.g., two users attempting to buy the last cohort slot simultaneously).
- Responsive & accessibility audit (contrast, `44px` touch targets, keyboard navigation, loading skeletons, empty/error states).
- Configure production environment variables, PostgreSQL backups, Cloudflare R2 CORS/custom domain, and SMTP deliverability (SPF/DKIM).
- Populate real creator photography, initial ~50 recipes (2–3 free), first Dream Body cohort, and Personal Coaching templates.
