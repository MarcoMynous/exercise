# Fitness Platform — Scope, Do's & Don'ts (`scope-and-guardrails.md`)

Clear boundaries keep v1 focused, fast to ship, and easy to maintain.

---

## 1. What To Do (In-Scope for v1)

- **Mobile-first Member App, Desktop-first Admin App:** Optimize every member interaction for one-handed phone use at the gym or in the kitchen, and every admin screen for fast searching, filtering, and roster management.
- **Server-Side Entitlement Enforcement:** Always verify `entitlements` on the server (Server Components, Server Actions, API routes, and R2 presigned URL endpoints) before returning paid workouts, demo videos, or locked recipe instructions.
- **Atomic Cohort Slot Protection:** Always check and increment `enrolled_count` inside a database transaction (`SELECT ... FOR UPDATE`) during Dream Body Program fulfillment so limited-slot cohorts can never be oversold.
- **Idempotent Paystack Webhooks:** Treat `reference` as the idempotency key so duplicate webhook deliveries or callback retries never create duplicate enrollments or duplicate emails.
- **Money in Minor Units:** Store all prices and transactions as integers in minor units (`kobo` for `NGN`) with an explicit `currency` field.
- **Decouple Publication from Payment:** Admins can draft, edit, publish, or archive content freely without breaking existing user entitlements.
- **Audit Everything Operational:** Log payments, manual entitlement grants/revocations, cohort enrollments, and check-in submissions to `activity_logs`.
- **Calm, Clear Feedback States:** Every payment, magic-link send, check-in submission, and locked recipe state must explain clearly what happened and what to do next.

---

## 2. What NOT To Do (Out of Scope / Non-Goals for v1)

- **No Native iOS/Android Apps in v1:** Build a responsive web app first; do not split effort into React Native/Flutter until the web platform is validated.
- **No Generic Social Feed / Community Forum:** Keep the experience personal and creator-led—no member-to-member chat, comments feed, or public leaderboards in v1.
- **No Real-Time Messaging / Live Video Calls:** Personal Coaching communication in v1 is structured around **Weekly Check-Ins** and coach feedback, not a real-time chat app.
- **No Medical or Clinical Advice:** Progress tracking is strictly lightweight workout completion, personal metrics, and coaching reflections—no diagnostic scores, calorie-deficit prescriptions, or clinical claims.
- **No Complex Meal-Plan Generators or Grocery Delivery Integrations:** Cookbook v1 focuses on curated, repeat-use recipes with ingredients, steps, prep time, and macros.
- **No Hardcoded Prices or Programs in Code:** Prices (individual recipes, full cookbook, cohorts, coaching tiers) and program durations live in PostgreSQL so admins can change them without a deploy.
- **No Storing Media in PostgreSQL or Git:** All demo videos, recipe photos, and check-in photos go to Cloudflare R2 via presigned URLs.
- **No Public Exposure of Private Check-In Photos:** Check-in photos must never use public bucket URLs—only short-lived, role-checked presigned GET URLs.
- **No Loud/Gamified "Bro-Fitness" UI:** Avoid neon accents, aggressive countdown popups, streak-shaming modals, or cluttered charts that break the luxury wellness feel.

---

## 3. Definition of Done (For Every Feature)

1. Matches the Burgundy & Cream design tokens and component specs in [design/design.md](../design/design.md).
2. Enforces auth & entitlement checks on the server.
3. Handles loading, empty, locked, and error states gracefully.
4. Verified on mobile viewport (`375px`) for Member features and desktop (`1280px+`) for Admin features.
5. Typechecks cleanly (`pnpm typecheck` / `pnpm build`).
