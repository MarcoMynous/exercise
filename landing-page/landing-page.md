# Fitness Platform — Landing Page Specification (`landing-page.md`)

> **Placeholder Brand:** `ATELIER FIT` (swap with final creator/brand name before launch)
> **Master Design Template:** [DESIGN.md](../DESIGN.md)
> **Approved Visual Mockups:**
> - Desktop Full-Page: [landing-page-mockup.png](./landing-page-mockup.png)
> - Mobile 3-Screen Flow: [landing-page-mobile-mockup.png](./landing-page-mobile-mockup.png)
> **Palette:** `#FFF8F0` Cream · `#722F43` Deep Burgundy · `#C9A88A` Warm Sand · `#23191C` Espresso Ink

---

## 1. Strategic Purpose & Social Traffic Flow

Most visitors arrive directly from **Instagram, TikTok, or YouTube bio links** on a phone (`375px–430px`). Every section is engineered to answer one question in order:

1. **Hero:** *Who is this creator and what is the promise?*
2. **Before & After Transformations:** *Does this method actually produce visible, real results?*
3. **Training Offers:** *Which track fits me — limited-slot Dream Body Program or 1-on-1 Personal Coaching?*
4. **The Cookbook & Bundle:** *How does nutrition fit in — can I try free recipes, buy one for `₦3,000`, or unlock all 50+?*
5. **Creator Story & Method:** *Why should I trust this approach over extreme fitness programs?*
6. **FAQ & Final CTA:** *How fast do I get access after paying via Paystack?*

---

## 2. Exact Layout & Responsive Grid Specs

| Property | Mobile (`< 768px`) | Desktop (`1280px+`) |
|---|---|---|
| Max content width | `100%` (`px-6` / `24px` gutters) | `max-w-6xl` (`1152px`, `px-8`) |
| Section vertical padding | `py-14` (`56px`) | `py-24` (`96px`) |
| Card padding | `p-6` (`24px`) | `p-8` (`32px`) |
| Card border & radius | `1px solid #EADFD5`, `rounded-2xl` (`16px`) | `1px solid #EADFD5`, `rounded-2xl` (`16px`) |
| Hero layout | Stacked (copy → CTAs → `4:5` portrait) | 12-col split (6 cols copy, 6 cols portrait) |
| Before & After grid | 1-col stack (`gap-6`) | 2-col equal grid (`gap-8`) |
| Offers grid | 1-col stack (`gap-6`) | 2-col equal grid (`gap-8`) |
| Cookbook band | Stacked on `#F7EFE6` full-bleed band | 12-col split (5 cols copy/pricing, 7 cols recipe cards) |

---

## 3. Section-by-Section Blueprint & Full Copy Deck

### Section 0 — Sticky Minimal Navigation (`h-16`)
- **Left:** Serif wordmark `ATELIER FIT` (`20px`, tracked `+0.08em`).
- **Center (Desktop only):** `Results` (`#results`) · `Programs` (`#offers`) · `Cookbook` (`#cookbook`).
- **Right:**
  - `Member Sign In` → `/sign-in` (text link, `#635559`, hover `#722F43`).
  - `Start Now` → scrolls to `#offers` (burgundy pill, `h-10 px-5`, hidden on extra-small screens if crowded, or compact).
- **Scroll Behavior:** Transparent over `#FFF8F0` at top; switches to `bg-[#FFF8F0]/90 backdrop-blur-md border-b border-[#EADFD5]` after `24px` scroll.

---

### Section 1 — Editorial Hero
- **Eyebrow:** `CREATOR-LED TRAINING & NUTRITION` (`12px`, uppercase, `+0.08em`, `#722F43`).
- **Headline (`h1`):** `Sculpted strength, calm rituals, lasting results.` (`Cormorant Garamond 500`, `36px` mobile / `54px` desktop, line-height `1.1`).
- **Subcopy:** `Structured workouts, personal coaching with weekly check-ins, and 50+ high-protein recipes built for real life—not extremes.` (`16px`, `#635559`, max-width `46ch`).
- **Primary CTA:** `Explore Programs` (`#722F43` fill, `#FFF8F0` text, `rounded-full`, `min-h-[48px]`).
- **Secondary CTA:** `Browse the Cookbook` (`#FFFFFF` fill, `1px solid #C9A88A`, `#722F43` text, `rounded-full`, `min-h-[48px]`).
- **Trust Micro-Line:** `Instant Paystack access · Passwordless magic-link sign-in · Mobile-first member app` (`12px`, `#948589`).
- **Right Media (`4:5` Portrait):** Warm studio portrait of the creator with a subtle floating glass/cream pill in the bottom-left corner:
  - Dynamic live data from DB: `Next Dream Body Cohort · 5 of 20 slots left` (updates automatically as slots fill).
- **Hairline Trust & Stats Bar (directly below Hero, `border-y border-[#EADFD5]`):**
  - 4 calm, high-trust metrics in tabular numerals: `2,400+ Members` · `50+ Macro Recipes` · `Weekly Coach Check-Ins` · `Instant Paystack Access`.

---

### Section 2 — Before & After Transformations (`#results`)
- **Eyebrow:** `REAL TRANSFORMATIONS`
- **Heading (`h2`):** `Consistent training. Visible change.`
- **Subcopy:** `Real members who committed to structured weeks, weekly check-ins, and simple nourishment.`
- **Card Anatomy (3-column editorial grid on desktop, clean stack/carousel on mobile):**
  - **Photo Pair:** Two side-by-side `4:5` portraits (`gap-2`, `rounded-xl`, `object-cover`).
  - **Corner Tags:** Minimal translucent dark-espresso pills (`rgba(35,25,28,0.68)`, `#FFF8F0` text, `10px` uppercase) labeled `BEFORE` and `AFTER` at bottom-left of each frame.
  - **Program Pill:** Soft burgundy tint (`#F5E9EC`, `#722F43` text):
    - Card 1: `8 Weeks · Dream Body Program`
    - Card 2: `12 Weeks · Personal Coaching`
    - Card 3: `6 Weeks · Dream Body Program`
  - **Client Quote:**
    - Card 1: *"I stopped guessing at the gym. Every week was clear, calm, and doable."* — **Amara O.**
    - Card 2: *"The weekly check-ins changed everything—I stayed consistent even on busy weeks."* — **Sarah M.**
    - Card 3: *"Simple workouts and recipes I actually look forward to cooking."* — **Tola A.**
- **Calm Disclaimer (centered below grid, `12px`, `#948589`):** *Individual results vary based on consistency, starting point, and nutrition.*

---

### Section 2.5 — Inside the Member App Showcase
- **Purpose:** Show visitors what they actually get after checkout so the product feels tangible and premium.
- **Layout:** 12-column split on `#FFF8F0` cream:
  - **Left (5 cols):** Sleek mobile phone preview frame showing the **Exercise Player** (looping `4:5` demo video, `3 × 12 reps · 60s rest`, burgundy `Mark Complete` button).
  - **Right (7 cols):** Editorial heading (*"Designed for your phone at the gym and in the kitchen."*) + 3 numbered feature rows with `#EADFD5` hairline dividers:
    - `01 · Short Exercise Demo Loops` — Follow form cues, sets, reps, and built-in rest timers one-handed.
    - `02 · Weekly Coaching Check-Ins` — Submit metrics, reflections, and optional private progress photos for coach review.
    - `03 · One-Tap Recipe Unlocks` — Enjoy free recipes immediately, unlock any dish for `₦3,000`, or unlock all 50+ at once.

---

### Section 3 — Choose Your Path (3-Column Offers with Featured Burgundy Bundle) (`#offers`)
- **Eyebrow:** `TRAINING & BUNDLES`
- **Heading (`h2`):** `Choose your path.`
- **Subcopy:** `Join a limited-slot Dream Body cohort, unlock the full Training + Cookbook bundle, or work 1-on-1 with Personal Coaching.`
- **Layout:** 3-column grid on desktop (`gap-6`), stacked on mobile. The center **Bundle** card uses a **Deep Burgundy (`#722F43`)** surface with cream text (`#FFF8F0`) and a champagne-sand badge (`BEST VALUE · BUNDLE`) for unmistakable visual hierarchy.

#### Card A (Left, White) — Dream Body Program (Limited-Slot Cohort)
- **Top Badges:** `COHORT PROGRAM` (sand pill) + live availability badge:
  - `> 5 slots left`: `8 of 20 slots left` (soft sage/sand)
  - `1–5 slots left`: `5 of 20 slots left` (soft amber `#F9EFE4` / `#A66A2C`)
  - `0 slots left`: `Cohort Full` (soft danger `#F8E9E9` / `#9E2A2B`)
- **Title:** `Dream Body Program`
- **Subtitle:** `8-Week Sculpt · Starts [Dynamic Date]` *(supports 2-week, 1-month, 8-week, or 2-month cohorts configured in Admin)*
- **Price (tabular):** `₦45,000` `one-time`
- **Included Bullets:**
  - Week-by-week structured workouts with short looping demo videos
  - Exact sets, reps, built-in rest timer, and creator coaching notes
  - Admin-tracked cohort roster & personal completion progress
  - Strictly capped slots so every intake stays focused
- **CTA Button:**
  - Open: `Reserve My Slot` (opens Paystack Checkout Sheet)
  - Full: `Sold Out · Join Next Waitlist` (captures email for next cohort notification)

#### Card B — Personal Coaching
- **Top Badge:** `1-ON-1 GUIDANCE` (soft burgundy pill)
- **Title:** `Personal Coaching`
- **Subtitle:** `Tailored Training + Weekly Check-Ins`
- **Price (tabular):** `₦75,000` `per coaching block`
- **Included Bullets:**
  - Workouts and training plan assigned directly to your dashboard
  - Structured **Weekly Check-Ins** (metrics, reflections & optional private photos)
  - Direct coach review and written feedback every week
  - Ongoing workout history & personal progress tracking
- **CTA Button:** `Register for Personal Coaching` (opens Paystack Checkout Sheet)

---

### Section 4 — The Cookbook & Bundle (`#cookbook`)
- **Surface:** Full-bleed `#F7EFE6` soft sand-tinted band with `1px` top/bottom `#EADFD5` hairlines.
- **Left Column (Copy & Pricing):**
  - **Eyebrow:** `THE COOKBOOK · 50+ RECIPES`
  - **Heading (`h2`):** `Nourish without overthinking.`
  - **Subcopy:** `High-protein, flavor-first meals with prep times, ingredients, step-by-step instructions, and macros. Enjoy 2–3 free recipes inside, unlock individual recipes for ₦3,000 each, or unlock the full library once.`
  - **Pricing Summary Card (`#FFFFFF`, `rounded-xl`, `p-5`, `border-[#EADFD5]`):**
    - `Full Cookbook (All 50+ Recipes)` — **`₦25,000`** *(one-time)*
    - `Single Recipe (Inside Dashboard)` — **`₦3,000`** *(à la carte)*
    - Divider (`#EADFD5`)
    - `Training + Full Cookbook Bundle` — **`₦62,000`** *(Save `₦8,000` · Best Value)*
  - **CTAs:** `Unlock Full Cookbook` (burgundy pill) + `Get the Bundle` (sand outline pill).
- **Right Column (Live UI Preview Cards):**
  - **Card 1 (Free Recipe):** *Spiced Berry Chia Bowl* · `Free` sage pill · `10 min · 340 kcal · 24g P`.
  - **Card 2 (Locked À la carte Recipe):** *Suya Glazed Salmon Bowl* · subtle warm veil + `🔒 Locked` sand pill · `25 min · 480 kcal · 41g P` · burgundy pill `Unlock · ₦3,000`.

---

### Section 5 — Creator Story & Method
- **Layout:** Centered editorial column (`max-w-3xl`) or 2-column portrait + letter on `#FFF8F0`.
- **Headline (`h2`):** `Built for women and men who want structure without chaos.` *(adjust gender focus once final brand voice is set)*
- **3 Quiet Pillars (3-col row, hairline top borders):**
  - `01 · Structure` — Clear weekly plans with short demo loops so you never waste time guessing.
  - `02 · Accountability` — Weekly check-ins and cohort tracking that keep you moving forward calmly.
  - `03 · Nourishment` — Realistic, delicious recipes with macros already calculated for you.

---

### Section 6 — Minimal FAQ Accordion (`#faq`)
- Clean single-column (`max-w-2xl`), `1px solid #EADFD5` dividers, smooth expand/collapse:
  1. **How do I get access after paying?** — Right after Paystack confirms your payment, we email a passwordless magic sign-in link to the exact email you used at checkout. Tap it once and you're in.
  2. **What's the difference between Dream Body and Personal Coaching?** — Dream Body is a fixed-duration, limited-slot cohort (e.g., 2 weeks, 8 weeks, or 2 months). Personal Coaching gives you an assigned training plan plus weekly check-ins reviewed directly by your coach.
  3. **Do I have to buy the full Cookbook?** — No. Every member can access 2–3 free recipes right away, unlock single recipes for `₦3,000` whenever they want, or unlock all 50+ recipes with one payment.
  4. **Is this designed for my phone?** — Yes. The member experience is built mobile-first so you can follow demo loops at the gym and check off recipe ingredients in the kitchen with one hand.
  5. **What if a Dream Body cohort is sold out?** — Each cohort has a hard slot limit enforced automatically. When a cohort fills up, you can join the waitlist for the next intake or start immediately with Personal Coaching or the Cookbook.

---

### Section 7 — Final CTA Banner & Minimal Footer
- **Final CTA Card:** Full-width rounded container (`rounded-3xl`, `#722F43` deep burgundy fill, `py-16 px-8`, centered):
  - Serif Heading (`#FFF8F0`): `Ready when you are.`
  - Subcopy (`#F5E9EC`): `Pick your training track or start with the cookbook—your dashboard is one click away.`
  - CTA Button (`#FFF8F0` fill, `#722F43` text, `rounded-full`): `Choose Your Access`
- **Minimal Footer:** Single clean row on `#FFF8F0` (`border-t border-[#EADFD5]`):
  - Left: `ATELIER FIT` · `© 2026`
  - Center: `Member Sign In` · `Privacy` · `Terms`
  - Right: `Payments secured by Paystack`

---

## 4. Paystack Checkout Sheet & Interactive States

Clicking any purchase CTA opens a **calm bottom sheet (mobile) / centered modal (desktop)** without leaving the page until Paystack launches:

1. **Selected Offer Summary:** Item name, duration/access type, and exact NGN price (`tabular-nums`).
2. **Form Fields (Minimal — 2 inputs only):**
   - `Email Address` *(required — helper text: "Your magic sign-in link will be sent here")*
   - `First Name` *(optional — used to personalize your dashboard greeting)*
3. **Primary Button:** `Pay ₦45,000 with Paystack` (shows spinner + `Preparing checkout...` on submit).
4. **Error & Edge States:**
   - **Slot taken while checking out:** Calm inline warning (`"This cohort just filled its final slot. Join the waitlist or choose Personal Coaching."`).
   - **Payment cancelled/failed:** Returns cleanly with `"Payment wasn't completed—no charge was made. Try again whenever you're ready."`
5. **Post-Payment Callback (`/checkout/callback`):**
   - Server verifies Paystack reference → grants entitlement → dispatches Nodemailer magic link.
   - Displays a warm cream confirmation card: **`You're in. Check your inbox.`** with the user's email, a `"Resend magic link"` button (60s cooldown), and a direct `"Open Member App"` button if they were already signed in.

---

## 5. Photography & Media Asset Checklist (Before Launch)

All images are uploaded to **Cloudflare R2** and served as optimized WebP/AVIF via Next.js `<Image>`:

| Asset | Aspect Ratio | Recommended Min Resolution | Mood / Art Direction |
|---|---|---|---|
| Hero Creator Portrait | `4:5` | `1200 × 1500px` | Warm natural window light, neutral/cream/burgundy activewear, calm confident posture |
| Before & After Pairs (×2–4) | `4:5` each | `800 × 1000px` per photo | Consistent lighting & framing between Before and After; authentic, non-over-edited |
| Cookbook Preview Photos (×2) | `4:3` | `1000 × 750px` | Overhead or 45° editorial food styling on ceramic/linen surfaces |
| Creator Story Portrait | `4:5` or `1:1` | `1000 × 1000px` | Approachable, editorial lifestyle portrait |
| Open Graph Social Share Image | `1.91:1` | `1200 × 630px` | Cream background, serif title, creator portrait (for Instagram/WhatsApp/X link previews) |

---

## 6. SEO & Performance Targets

- **Meta Title:** `ATELIER FIT — Creator-Led Training, Coaching & Nutrition`
- **Meta Description:** `Join limited-slot Dream Body cohorts, register for Personal Coaching with weekly check-ins, or unlock 50+ high-protein recipes.`
- **Mobile Performance:** Preload hero portrait (`priority`), use `next/font/google` for `Cormorant Garamond` and `Plus Jakarta Sans` with `display: "swap"`, and keep landing page JS minimal (Server Components for all static/cohort-read sections; Client Component only for Checkout Sheet and FAQ accordion).
