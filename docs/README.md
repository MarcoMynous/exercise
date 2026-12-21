# Fitness Platform — Documentation

This directory holds the core product, scope, roadmap, and technical documentation for the Fitness Platform. Visual and UI specifications live in the sibling [design/](../design/) directory.

## Document Index

| Document | Purpose | Status |
|---|---|---|
| [project-brief.md](./project-brief.md) | Product summary, target users, business model, offerings, principles, and stack decisions | Ready |
| [roadmap.md](./roadmap.md) | Phased build plan (Phase 0 → Phase 4) with deliverables and exit criteria | Ready |
| [scope-and-guardrails.md](./scope-and-guardrails.md) | Explicit Do's, Don'ts, v1 non-goals, and engineering/security guardrails | Ready |
| [user-flows.md](./user-flows.md) | End-to-end journeys: Landing → Paystack Checkout → Magic-Link Sign-In → Onboarding → Member & Admin workflows | Ready |
| [architecture.md](./architecture.md) | Turborepo + Next.js App Router, Drizzle + Postgres, Better Auth + Nodemailer, Paystack webhooks, and Cloudflare R2 | Ready |
| [data-model.md](./data-model.md) | PostgreSQL + Drizzle schema for Users, Payments, Entitlements, Programs/Cohorts, Coaching Check-Ins, Recipes, and Activity | Ready |

## Master Design Template

- [DESIGN.md](../DESIGN.md) — **Single source of truth** for the Burgundy & Cream luxury wellness design template (tokens, typography, component recipes, and rules for all future screens).

## Design Workspace (`../design/`)

| File | Purpose |
|---|---|
| [design/design.md](../design/design.md) | Burgundy & Cream luxury wellness design system (colors, typography, spacing, components) |
| [design/tokens.css](../design/tokens.css) | Ready-to-use CSS custom properties and Tailwind CSS v4 `@theme` tokens |
| [design/screens-member.md](../design/screens-member.md) | Screen-by-screen layout specs for Landing, Onboarding, and the 5 Member App tabs |
| [design/screens-admin.md](../design/screens-admin.md) | Screen-by-screen layout specs for all 7 Admin App views |
| [design/preview.html](../design/preview.html) | Interactive visual preview of the Burgundy & Cream palette, typography, and key Member/Admin components |

## Landing Page (`../landing-page/`)

| File | Purpose |
|---|---|
| [landing-page/landing-page.md](../landing-page/landing-page.md) | Minimalist landing page copy, section-by-section blueprint, Before & After spec, and Paystack flow |
| [landing-page/landing-page-mockup.png](../landing-page/landing-page-mockup.png) | Visual Burgundy & Cream luxury wellness landing page mockup |
