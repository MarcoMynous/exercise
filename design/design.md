# Fitness Platform — Design System (`design.md`)

> **Aesthetic Direction:** Luxury Wellness · Personal, Editorial, and Calm
> **Primary Palette:** Burgundy & Cream (`#FFF8F0`, `#722F43`, `#C9A88A`)
> **Related Files:** [tokens.css](./tokens.css) · [screens-member.md](./screens-member.md) · [screens-admin.md](./screens-admin.md) · [preview.html](./preview.html)

---

## 1. Design Philosophy

The platform serves two connected moods under one cohesive brand:

1. **Member App (Mobile-First):** Feels like a private luxury wellness editorial—warm, unhurried, tactile, and deeply personal. Generous whitespace, refined serif headlines, rich creator photography, and calm burgundy/sand accents. No loud neon fitness clichés, no cluttered gamification badges.
2. **Admin App (Desktop-First):** Shares the same brand tokens so it feels unmistakably connected, but dials back editorial drama in favor of **operational clarity**—clean neutral surfaces, crisp tabular data, clear status pills, fast search, and scannable tables for cohorts, payments, check-ins, and content.

---

## 2. Color System

### Core Brand Tokens

| Token | Hex | Role |
|---|---|---|
| `--bg-cream` | `#FFF8F0` | Primary Member App canvas — warm, organic off-white |
| `--brand-burgundy` | `#722F43` | Primary brand color — CTAs, active nav states, key accents, editorial highlights |
| `--brand-sand` | `#C9A88A` | Secondary luxury accent — subtle borders, tags, dividers, warm badges, secondary highlights |

### Extended Neutrals & Surfaces

| Token | Hex | Role |
|---|---|---|
| `--surface-card` | `#FFFFFF` | Elevated cards on cream canvas (workouts, recipes, check-in cards) |
| `--surface-tinted` | `#F7EFE6` | Soft warm sand tint for secondary panels, macro chips, and coaching notes |
| `--surface-admin` | `#FAF8F6` | Cooler warm alabaster canvas for high-density Admin views |
| `--brand-burgundy-hover` | `#5B2334` | Hover/pressed state for primary burgundy buttons |
| `--brand-burgundy-soft` | `#F5E9EC` | Soft burgundy tint for active pills, selected states, and subtle callouts |
| `--text-primary` | `#23191C` | Warm deep espresso-charcoal (softer and richer than pure `#000000`) |
| `--text-secondary` | `#635559` | Secondary copy, metadata, captions |
| `--text-muted` | `#948589` | Placeholders, timestamps, disabled labels |
| `--border-subtle` | `#EADFD5` | Hairline dividers and card outlines |

### Semantic Status Colors (Muted Luxury Palette)

| Token | Hex | Soft Tint | Usage |
|---|---|---|---|
| `--status-success` | `#2F6B4F` | `#E8F2EC` | Completed workout, paid Paystack transaction, active entitlement, unlocked/free recipe |
| `--status-warning` | `#A66A2C` | `#F9EFE4` | Limited cohort slots remaining (`e.g., 4 slots left`), weekly check-in due |
| `--status-danger` | `#9E2A2B` | `#F8E9E9` | Payment failed, cohort sold out, revoked access, destructive actions |
| `--status-info` | `#4A5D73` | `#ECF1F6` | Scheduled program start date, informational callouts |

---

## 3. Typography

Pair an **editorial high-contrast serif** for voice and headings with a **clean humanist sans-serif** for UI, workout reps, macros, prices (`₦`), and admin tables.

- **Display / Editorial Headings:** `Cormorant Garamond` (weights `500`, `600`, italic `500` for editorial emphasis)
- **UI / Body / Data:** `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`)
- **Numeric Data:** Always apply `tabular-nums` (`font-variant-numeric: tabular-nums`) to sets, reps, rest timers, macros, NGN prices, and admin table columns.

### Type Scale (Mobile-First)

| Role | Font | Size / Line-Height | Usage |
|---|---|---|---|
| Display Hero | Serif 500 | `34px / 1.12` (desktop `52px`) | Landing hero, editorial quotes |
| Page Title | Serif 600 | `28px / 1.18` | Member screen headers (`Training`, `Cookbook`, `Progress`) |
| Section Heading | Serif 600 | `22px / 1.25` | Program titles, recipe titles, onboarding headings |
| Card Title | Sans 600 | `16px / 1.35` | Workout cards, recipe cards, cohort names, admin headers |
| Body | Sans 400 | `15px / 1.55` | Coaching notes, recipe steps, onboarding copy |
| Label / Meta | Sans 500 | `12px / 1.3` (`+0.04em`) | Macros, prep time, `WEEK 2 · DAY 3`, status pills |

---

## 4. Spacing, Shape & Elevation

- **Spacing rhythm:** 4px base grid (`4, 8, 12, 16, 20, 24, 32, 48, 64`). Member screens favor generous vertical breathing room (`24px–32px` between sections).
- **Border Radius:**
  - Cards & Media containers: `16px` (`rounded-2xl`)
  - Inputs & Secondary buttons: `12px` (`rounded-xl`)
  - Primary editorial CTAs & Badges/Pills: `9999px` (`rounded-full`)
- **Elevation:** Prefer **hairline borders (`1px solid #EADFD5`)** and **ultra-soft warm shadows** (`0 4px 20px rgba(35, 25, 28, 0.05)`) over heavy drop shadows.
- **Photography Aspect Ratios:**
  - `4:5` — Creator editorial hero portraits & exercise demo loops
  - `4:3` — Cookbook recipe cards & detail headers
  - `16:9` — Wide program banners

---

## 5. Core Component Patterns

### Buttons
- **Primary (`bg-burgundy`):** `#722F43` fill, `#FFF8F0` text, `rounded-full`, `min-h-[48px]` on mobile, hover `#5B2334`.
- **Secondary (`outline-sand`):** Transparent or `#FFFFFF` fill, `1px solid #C9A88A`, `#722F43` text, `rounded-full`.
- **Ghost / Subtle:** `#F7EFE6` fill, `#23191C` text, `rounded-xl`.

### Locked vs. Unlocked Recipe Card
- **Free / Unlocked:** Crisp `4:3` photo, subtle top-left pill (`Free` in sand tint or `Unlocked` in sage tint), title, prep time + macro line (`20 min · 420 kcal · 34g P`).
- **Locked (À la carte):** Photo with gentle warm veil (`rgba(35, 25, 28, 0.18)`) and crisp lock badge, title & macros visible, primary burgundy pill CTA **`Unlock · ₦3,000`**, plus subtle secondary link **`Unlock Full Cookbook`**.

### Dream Body Cohort Card
- Displays cohort title, duration badge (`8 Weeks`), start date, and live **Slot Counter** (`5 of 20 slots left` in warning amber tint, or `Sold Out` in muted danger tint).
- Enrolled members see a calm burgundy progress bar (`Week 3 of 8 · 12/24 workouts`) and direct `Resume Workout` CTA.

### Exercise Player Card
- Designed for one-handed gym/home use: looping muted video (`rounded-2xl`), tabular **Sets × Reps** + interactive **Rest Timer**, collapsible **Coach Notes** in `#F7EFE6`, and large `48px` **Mark Complete** button.

### Weekly Check-In Card (Personal Coaching)
- Calm card surfacing current week's status (`Due This Week`, `Submitted`, `Reviewed by Coach`) with step-by-step inputs and optional private progress photo upload.

---

## 6. Accessibility & Polish Rules

- **Contrast:** `#722F43` on `#FFF8F0` (>7:1 WCAG AA/AAA); `#23191C` on `#FFF8F0` (>14:1 WCAG AAA). Never place white text directly on `#C9A88A` (sand) for small labels—use `#23191C` or `#722F43` on sand surfaces.
- **Touch Targets:** Minimum `44px × 44px` on all mobile buttons, tabs, and checkboxes.
- **Motion:** Subtle `150ms–250ms ease-out` transitions; respect `prefers-reduced-motion`.
- **States:** Warm shimmer skeletons (`#F0E6DC`), clear empty states, and calm Paystack/magic-link confirmation states.
