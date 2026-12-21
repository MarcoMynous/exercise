# Admin App — Screen Blueprints (`screens-admin.md`)

All Admin App screens are **desktop-first (`1280px+`)** on `#FAF8F6` alabaster with crisp `#FFFFFF` panels, `#EADFD5` borders, tabular numerals, and `#722F43` primary actions.

---

## Admin Shell (`/(admin)/admin/*`)
- **Fixed Left Sidebar (`240px`):** Brand mark + `Admin` badge, 7 navigation items (`Overview`, `Users`, `Payments`, `Training`, `Cookbook`, `Activity`, `Settings`), and quick link to `View Member App ↗`.
- **Top Header Bar:** Page title, global quick search (`⌘K` for users/payments/recipes), and signed-in admin email.

---

## 1. Overview (`/admin`)
- **4 KPI Cards (top row):**
  1. Active Members
  2. Active Cohort Fill Rate (e.g., `15 / 20 slots · 75%`)
  3. Revenue (30d, NGN `₦` via Paystack)
  4. Pending Weekly Check-Ins (badge count linking directly to review queue)
- **Two-Column Body:**
  - **Left:** Pending Weekly Check-Ins queue (quick `Review` button) + Active Dream Body Cohorts slot progress bars.
  - **Right:** Recent Activity feed (Paystack purchases, cohort sign-ups, check-in submissions).

---

## 2. Users (`/admin/users`)
- **Toolbar:** Search by email/name + filter pills (`All`, `Personal Coaching`, `Dream Body`, `Full Cookbook`, `À la carte`).
- **Users Table:** Name/Email · Active Entitlements (pills) · Total Spent (`₦`) · Last Sign-In · Actions.
- **User Detail Drawer / Page (`/admin/users/[id]`):**
  - Entitlements list with **`+ Grant Access`** and **`Revoke`** controls (requires short reason, writes to `activity_logs`).
  - Enrolled Dream Body cohorts, assigned Coaching plan, check-in history, and Paystack payment history.

---

## 3. Payments (`/admin/payments`)
- **Toolbar:** Search by email or Paystack reference + Status filter (`All`, `Succeeded`, `Pending`, `Failed`) + Offer Type filter.
- **Ledger Table:** Date · Reference · Customer Email · Offer / Item · Amount (`₦` tabular) · Status Pill · Webhook Verified indicator.
- **Row Detail Modal:** View formatted Paystack metadata and linked entitlement record.

---

## 4. Training (`/admin/training`)
Organized into 3 clean sub-tabs:
1. **Dream Body Programs (Cohorts):**
   - Cards/Table showing Program Name, Duration (`2 Weeks`, `8 Weeks`, `2 Months`), Dates, Price (`₦`), **Slots (`15 / 20`)**, Status (`Open`, `Full`, `Draft`, `Archived`).
   - **`+ New Cohort`** modal/form.
   - **Cohort Detail View:** Manage cohort workouts AND inspect the **Enrolled Roster** table (member email, join date, workouts completed %).
2. **Personal Coaching:**
   - **Clients Roster:** List of active coaching clients, assigned workout plan, last check-in status (`Pending Review` / `Reviewed` / `Overdue`).
   - **Assign Plan Drawer:** Assign a coaching template or custom workouts to a client.
   - **Check-In Review Panel:** View client's weekly metrics, notes, private R2 progress photos, and submit coach feedback (marks check-in `Reviewed`).
3. **Workout Library:**
   - Reusable multi-week templates and standalone workouts.
   - **Workout Editor:** Add/reorder exercises, upload short demo video to Cloudflare R2, set sets/reps/rest/coaching notes, toggle `Draft` / `Published` / `Archived`.

---

## 5. Cookbook (`/admin/cookbook`)
- **Toolbar:** Search recipes + filters (`All`, `Published`, `Draft`, `Free`, `Paid`) + **`+ New Recipe`** primary burgundy button.
- **Recipes Table:** Thumbnail + Title · Meal Type · Macros (`kcal / P`) · Access (`Free` or `₦3,000`) · Publication Status · Edit action.
- **Recipe Editor (`/admin/cookbook/[id]`):**
  - Cover image upload (R2), title, subtitle, meal type, prep/cook time, servings.
  - Macros inputs (`Calories`, `Protein`, `Carbs`, `Fat`).
  - Dynamic ingredients builder + step-by-step instructions builder.
  - Pricing & Visibility sidebar: Toggle `Free Preview`, set individual price (`₦`), and `Draft / Published / Archived` status.

---

## 6. Activity (`/admin/activity`)
- Chronological audit table: Timestamp · Event Type Pill · Actor · Subject User · Summary Metadata.
- Filter by category (`Payments`, `Entitlements`, `Check-Ins`, `Content`, `Auth`).

---

## 7. Settings (`/admin/settings`)
- **Brand Profile:** Platform/Creator name, tagline, contact email.
- **Default Pricing:** Full Cookbook price (`₦`), default single-recipe price (`₦3,000`), Bundle pricing configuration.
- **Integrations Status:** Read-only health checks for Paystack webhook secret, Nodemailer SMTP, and Cloudflare R2 bucket.
- **Admin Roles:** List of admin accounts.
