# Member App & Public Landing — Screen Blueprints (`screens-member.md`)

All Member App screens are **mobile-first (`375px–430px`)** on the `#FFF8F0` cream canvas, scaling gracefully to centered editorial layouts on tablet/desktop.

---

## 1. Public Landing Page (`/`)
- **Top Bar:** Minimal wordmark on left + `Member Sign In` ghost link on right.
- **Editorial Hero:** Portrait `4:5` creator photo, serif headline, 2-line method summary, primary burgundy pill CTA (`Explore Programs`).
- **Offers Section (3–4 clean cards):**
  1. **Personal Coaching:** Tailored training + weekly check-ins with coach feedback.
  2. **Dream Body Program:** Active cohort card showing duration (`8 Weeks`), start date, live **slot counter badge** (`5 of 20 slots left`), price (`₦`), and `Reserve My Slot` CTA.
  3. **The Cookbook (~50 Recipes):** Preview of 2–3 free recipes inside + one-time Full Cookbook unlock or individual recipe unlocks (`from ₦3,000`).
  4. **Bundle Card:** Subtle sand border highlight (`Best Value`) combining Training + Full Cookbook.
- **Checkout Modal / Sheet:** Email input (primary identity) + optional name → Paystack checkout trigger → calm confirmation state ("Check your inbox for your magic sign-in link").

---

## 2. Sign-In & Onboarding (`/sign-in`, `/app/onboarding`)
- **Sign-In:** Single centered card on cream canvas — email input + `Send Magic Link` burgundy button + clear "Check your email" confirmation state.
- **Onboarding (first-time only, 2 quick steps):**
  1. Welcome by name + confirm primary goal (e.g., *Tone & Sculpt*, *Fat Loss*, *Strength & Consistency*, *Healthy Cooking*).
  2. Optional starting metrics (weight, personal note) with clear `Skip for now` option → enters `/app`.

---

## 3. Member App Shell (`/(member)/app/*`)
- **Bottom Navigation Bar (Fixed, `64px` height + safe-area inset):**
  - 5 tabs: `Home`, `Training`, `Cookbook`, `Progress`, `Profile`.
  - Active tab: `#722F43` icon + label; Inactive: `#948589`.

### Screen 3.1 — Home (`/app`)
1. **Personal Header:** Serif greeting (`Good morning, Amara`) + subtle date.
2. **Primary Action Card ("Continue Today's Workout"):** Active workout title, program label (`Dream Body · Week 3, Day 2`), estimated time (`35 min`), and `Start Workout` burgundy CTA.
3. **Weekly Check-In Banner (Personal Coaching only):** Warm sand-tinted card (`#F7EFE6`) when this week's check-in is due, with direct `Submit Check-In` link.
4. **Cookbook Strip:** Horizontal scroll of 3–4 recipes (unlocked/free first, plus 1 featured locked recipe to browse).

### Screen 3.2 — Training (`/app/training`)
- **Top Segmented Control:** `My Training` | `Programs`
- **My Training:**
  - If **Personal Coaching**: Assigned plan/workouts list + coach note banner at top.
  - If **Dream Body Program**: Enrolled cohort card with progress bar (`12 of 24 workouts`), week selector pills (`W1`, `W2`, `W3`...), and daily workout rows with completion checkmarks.
- **Programs (Discovery):**
  - Open Dream Body cohorts with duration, start date, live slot counter, and `Join Cohort` Paystack CTA.
- **Workout / Exercise Player (`/app/training/workouts/[id]`):**
  - Sticky top bar with workout title + progress (`Exercise 2 of 6`).
  - Auto-looping muted `4:5` demo video card (R2).
  - Tabular **Sets × Reps** strip + interactive **Rest Timer** pill (`60s — Tap to start`).
  - Collapsible **Coach Notes** box (`#F7EFE6`).
  - Full-width burgundy `Complete Exercise` / `Finish Workout` button (`48px` height).

### Screen 3.3 — Cookbook (`/app/cookbook`)
- **Header + Search:** Serif `Cookbook` title + calm search input + horizontal filter pills (`All`, `Free`, `Unlocked`, `Breakfast`, `Lunch`, `Dinner`, `Smoothies`).
- **Full Cookbook Upsell Banner** (shown only if member does not own `cookbook_full`): Compact warm sand card (`Unlock all 50+ recipes with one payment`).
- **Recipe Grid (1-col mobile / 2-col tablet+):**
  - **Free / Unlocked Card:** `4:3` photo, `Free` or `Unlocked` badge, title, `20 min · 420 kcal · 34g P`.
  - **Locked Card:** `4:3` photo with subtle warm veil + lock icon, title & macros visible, burgundy pill CTA **`Unlock · ₦3,000`**.
- **Recipe Detail (`/app/cookbook/[slug]`):**
  - Hero photo, title, prep/cook/servings strip, 4-pill macro row (`Calories`, `Protein`, `Carbs`, `Fat`), interactive ingredient checklist (for repeat kitchen use), and clean numbered steps.

### Screen 3.4 — Progress (`/app/progress`)
- **Summary Strip:** Workouts completed this week + total completed.
- **Weekly Check-In Section (Personal Coaching):**
  - Current week card (`Due` / `Submitted` / `Reviewed`) with expandable coach feedback.
  - Check-in submission sheet: adherence (1–5), energy (1–5), weight, notes, optional private photo upload (R2).
- **Personal Metrics Log:** Simple list/trend of logged weight, waist, and personal reflections + `+ Log Metric` button.

### Screen 3.5 — Profile (`/app/profile`)
- Member name & email.
- **My Access & Entitlements:** Clean list of active access (e.g., *Personal Coaching*, *Dream Body — 8-Week Cohort*, *Full Cookbook* or *Unlocked Recipes count*).
- **Payment History:** Date, item, Paystack reference, amount (`₦`), status pill.
- Sign Out button.
