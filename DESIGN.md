# DESIGN.md — Master Design Template & Visual System

> **Purpose:** Single source of truth for the visual identity, tokens, typography, layout rhythm, and component patterns across the entire Fitness Platform (**Public Landing**, **Member App**, and **Admin App**). Always reference this file before building or modifying any UI screen.
>
> **Approved References:**
> - Landing Page Mockup: [landing-page/landing-page-mockup.png](./landing-page/landing-page-mockup.png)
> - Landing Page Spec: [landing-page/landing-page.md](./landing-page/landing-page.md)
> - CSS / Tailwind v4 Tokens: [design/tokens.css](./design/tokens.css)
> - Live HTML Style Preview: [design/preview.html](./design/preview.html)
> - Screen Blueprints: [design/screens-member.md](./design/screens-member.md) · [design/screens-admin.md](./design/screens-admin.md)

---

## 1. Brand Mood & Aesthetic Rules

- **Theme (Public Landing & Auth):** **Burgundy, Cream & Olive Green — Luxury Wellness** (60% Warm Cream `#FFF8F0`, 20% Burgundy `#722F43`, 10% Light Sand `#F0E4D8`, 7% Olive Green `#3F4D3A`, 3% Warm Sand `#C9A88A`)
- **Theme (Member App `/app/*`):** **Modern Botanical Luxury** — Pure White (`#FFFFFF`) primary canvas, Pale Sage (`#EAF0E7`) feature sections, Soft Sage (`#A8B5A2`) accents, Soft Mist (`#F3F5F1`) inputs/cards, Burgundy (`#722F43`) primary CTAs, Burgundy Tint (`#F3E8EC`) active nav highlights, Deep Charcoal (`#252B25`) primary ink, Muted Sage (`#626B61`) secondary ink, Dark Forest (`#35483B`) status/free labels, and Neutral Border (`#E3E8E0`).
- **Member & Landing Surface Mood:** Personal, editorial, warm, unhurried, museum-like minimalism. Generous whitespace, refined serif headings, warm photography, and calm burgundy/sage accents.
- **Admin Surface Mood:** Connected to the same brand tokens, dialed down to crisp operational clarity—cooler alabaster background (`#FAF8F6`), pure white tables, tabular numerals, fast search, and scannable status pills.
- **Strictly Forbidden:** Neon fitness greens/oranges, harsh pure-black `#000000` backgrounds, cluttered gamification badges, fake countdown timers, aggressive popups, or dense walls of unspaced text.

---

## 2. Color Tokens (Locked)

| Role | Token | Hex | Usage |
|---|---|---|---|
| **Member Canvas** | `--bg-cream` | `#FFF8F0` | Primary page background for Landing & Member App |
| **Primary Brand** | `--brand-burgundy` | `#722F43` | Primary buttons, active nav states, key editorial accents, final CTA band |
| **Primary Hover** | `--brand-burgundy-hover` | `#5B2334` | Hover & pressed state for primary burgundy controls |
| **Soft Brand Tint** | `--brand-burgundy-soft` | `#F5E9EC` | Program tags (`8 Weeks · Dream Body`), active pills |
| **Luxury Accent** | `--brand-sand` | `#C9A88A` | Secondary button borders, bundle highlights, subtle warm accents |
| **Card Surface** | `--surface-card` | `#FFFFFF` | Elevated cards on cream or admin canvas |
| **Tinted Surface** | `--surface-tinted` | `#F7EFE6` | Cookbook band, coaching notes, weekly check-in callouts, macro chips |
| **Admin Canvas** | `--surface-admin` | `#FAF8F6` | Desktop Admin App background |
| **Primary Ink** | `--text-primary` | `#302522` | Deep Brown — primary body text and headlines (never pure `#000000`) |
| **Olive Secondary** | `--color-olive` | `#3F4D3A` | Controlled secondary accent for Nutrition/Cookbook & Member Experience showcase |
| **Light Sand** | `--color-light-sand` | `#F0E4D8` | Secondary editorial backgrounds (Philosophy, Testimonials) and subtle card surfaces |
| **Secondary Ink** | `--text-secondary` | `#635559` | Subcopy, metadata, captions, table headers |
| **Muted Ink** | `--text-muted` | `#948589` | Placeholders, timestamps, disclaimers, inactive nav icons |
| **Hairline Border** | `--border-subtle` | `#EADFD5` | All card borders, dividers, table rules |

### Semantic Statuses (Muted Luxury)

| Status | Ink | Soft Background | Usage |
|---|---|---|---|
| **Success** | `#2F6B4F` | `#E8F2EC` | Paid Paystack transaction, completed workout, `Free` / `Unlocked` recipe |
| **Warning** | `#A66A2C` | `#F9EFE4` | Limited cohort slots (`5 of 20 slots left`), `Due This Week` check-in |
| **Danger** | `#9E2A2B` | `#F8E9E9` | Payment failed, `Cohort Full`, revoked access, destructive actions |
| **Info** | `#4A5D73` | `#ECF1F6` | Scheduled start dates, neutral notices |

> **Contrast Rule:** Never put white text on `#C9A88A` (sand) for small labels—always use `#23191C` or `#722F43` ink on sand surfaces.

---

## 3. Typography System

- **Display & Editorial Headings:** `Cormorant Garamond` (`400`, `500`, `600`, `700`, italic for editorial emphasis)
- **UI, Body, Copy & Tables:** `Manrope` (`400`, `500`, `600`, `700`)
- **Numeric Rule:** Apply `font-variant-numeric: tabular-nums` (`tabular-nums` in Tailwind) to **all** NGN prices (`₦3,000`, `₦45,000`), sets/reps, rest timers, macros, slot counters, and admin tables.

| Level | Font | Mobile | Desktop | Line-Height |
|---|---|---|---|---|
| Display Hero (`h1`) | Serif `500` | `36px` | `54px` | `1.10` |
| Section Title (`h2`) | Serif `600` | `28px` | `36px` | `1.18` |
| Card / Subheading (`h3`) | Serif `600` | `22px` | `24px` | `1.25` |
| UI Card Title | Sans `600` | `16px` | `16px` | `1.35` |
| Body Copy | Sans `400` | `15px` | `16px` | `1.55` |
| Eyebrow / Meta / Pill | Sans `600` | `11–12px` | `12px` | `1.30` (`+0.06em` uppercase for eyebrows) |

---

## 4. Shape, Spacing & Elevation

- **Spacing Scale:** 4px base rhythm (`8, 12, 16, 20, 24, 32, 48, 64, 96`).
- **Border Radii:**
  - Cards & Photo Containers: `rounded-2xl` (`16px`)
  - Inner Media / Inputs / Subtle Buttons: `rounded-xl` (`12px`)
  - Primary Editorial CTAs, Secondary CTAs & Status Pills: `rounded-full` (`9999px`)
  - Final CTA Banner: `rounded-3xl` (`24px`)
- **Borders & Shadows:** Always pair `#FFFFFF` cards with `1px solid #EADFD5` and an ultra-soft warm shadow (`0 4px 20px rgba(35, 25, 28, 0.05)`). Never use harsh gray drop shadows.
- **Touch Targets:** Minimum `44px × 44px` (`48px` height preferred for primary mobile CTAs).

---

## 5. Canonical Component Recipes

1. **Primary CTA Button:** `bg-[#722F43] text-[#FFF8F0] hover:bg-[#5B2334] rounded-full min-h-[48px] px-6 font-semibold text-sm transition-colors`
2. **Secondary Outline Button:** `bg-white text-[#722F43] border border-[#C9A88A] hover:bg-[#F7EFE6] rounded-full min-h-[48px] px-6 font-semibold text-sm transition-colors`
3. **Standard Editorial Card:** `bg-white border border-[#EADFD5] rounded-2xl p-6 md:p-8 shadow-[0_4px_20px_rgba(35,25,28,0.05)]`
4. **Before & After Card:** Standard Editorial Card containing two side-by-side `4:5` `rounded-xl` photos (`gap-2`) with bottom-left translucent `BEFORE`/`AFTER` pills, a soft-burgundy program duration pill, and a 1–2 line client quote.
5. **Dream Body Cohort Card:** Shows duration badge, live slot counter pill (`5 of 20 slots left` in warning amber; `Cohort Full` in muted danger), tabular NGN price, and primary `Reserve My Slot` CTA.
6. **Cookbook Recipe Card (Free vs. Locked):**
   - *Free / Unlocked:* Crisp `4:3` image + `Free`/`Unlocked` sage pill + title + tabular prep time & macros.
   - *Locked (À la carte):* `4:3` image with subtle warm veil + `🔒 Locked` sand pill + title + macros + burgundy pill `Unlock · ₦3,000`.
7. **Exercise Player Card (Member App):** Auto-looping muted `4:5` R2 demo video, tabular Sets × Reps + interactive Rest Timer, collapsible `#F7EFE6` Coach Notes, and `48px` `Complete Exercise` button.
8. **Admin Operational Table:** `#FFFFFF` table inside `#FAF8F6` page canvas, `1px solid #EADFD5` row hairlines, uppercase `11px` `#635559` headers, tabular currency/counts, and muted status pills.

---

## 6. Motion & Accessibility Standards

- **Transitions:** `150ms–250ms ease-out` for hovers, accordions, and sheet entrances. Respect `prefers-reduced-motion: reduce`.
- **Loading States:** Warm cream-sand shimmer skeletons (`#F0E6DC`), never stark gray spinners.
- **Keyboard & Screen Readers:** Visible `2px solid #722F43` focus rings (`focus-visible:outline`), semantic HTML headings (`h1` → `h2` → `h3`), descriptive `alt` text on all portraits, Before/After pairs, and recipe photos.
