# Fitness Platform — Architecture (`architecture.md`)

## 1. Tech Stack Overview

| Layer | Choice | Notes |
|---|---|---|
| **Monorepo** | Turborepo + `pnpm` workspaces | Shared types, DB schema, UI, payments, email, and storage |
| **Web Application** | Next.js (App Router) + TypeScript | Single web app with route groups for Landing, Member, and Admin |
| **Styling** | Tailwind CSS | Burgundy & Cream luxury wellness design tokens (`docs/design.md`) |
| **Database** | PostgreSQL | Primary relational store |
| **ORM** | Drizzle ORM + `drizzle-kit` | Type-safe schema, migrations, and queries |
| **Authentication** | Better Auth | Magic Link plugin + Admin role plugin (Drizzle adapter) |
| **Email** | Nodemailer | SMTP transport for magic links, receipts, and check-in notifications |
| **Payments** | Paystack | Checkout initialization, verification API, and signed webhooks (NGN primary) |
| **Media Storage** | Cloudflare R2 | S3-compatible object storage for exercise demo loops, recipe photos, and check-in photos |

---

## 2. Monorepo Structure

```text
exercise/
├── apps/
│   └── web/                      # Next.js App Router application
│       └── src/
│           ├── app/
│           │   ├── (marketing)/  # Public landing, offer details, checkout return
│           │   ├── (auth)/       # Sign-in, magic-link sent, verify callback
│           │   ├── (member)/app/ # Member App (Home, Training, Cookbook, Progress, Profile)
│           │   ├── (admin)/admin/# Admin App (Overview, Users, Payments, Training, Cookbook, Activity, Settings)
│           │   └── api/
│           │       ├── auth/[...all]/     # Better Auth handler
│           │       ├── paystack/webhook/  # Paystack signed webhook receiver
│           │       ├── paystack/verify/   # Post-checkout transaction verification
│           │       └── uploads/presign/   # Authenticated Cloudflare R2 presigned URLs
│           └── middleware.ts     # Session & role guards for /app and /admin
├── packages/
│   ├── db/                       # Drizzle schema, client, migrations, seed scripts
│   ├── ui/                       # Shared Tailwind tokens, primitives, luxury wellness components
│   ├── payments/                 # Paystack API client, signature verification, fulfillment logic
│   ├── email/                    # Nodemailer transport + HTML email templates
│   └── storage/                  # Cloudflare R2 (S3 SDK) presigned upload & public/signed URL helpers
├── docs/                         # Project documentation
├── turbo.json
└── pnpm-workspace.yaml
```

---

## 3. Authentication & Access Control

- **Identity:** Email is the primary user identifier. The email entered at Paystack checkout is matched (or created) as the user's account.
- **Better Auth Configuration:**
  - Uses the **Drizzle PostgreSQL adapter** (`packages/db`).
  - **Magic Link plugin:** Generates short-lived single-use sign-in links delivered via `packages/email` (Nodemailer).
  - **Admin plugin:** Enforces `role: 'member' | 'admin'`.
- **Route Protection:**
  - `/app/*` requires a valid authenticated session.
  - `/admin/*` requires an authenticated session with `role === 'admin'` (enforced in both layout/server components and every admin Server Action / API route).
- **Content Authorization (Entitlements):**
  - Never rely solely on UI hiding. Every Server Component, API route, and media helper checks entitlements server-side before returning paid workout steps, demo videos, or locked recipe instructions.

---

## 4. Paystack Payment & Entitlement Architecture

Paystack is the **system of record** for payment events, while PostgreSQL is the system of record for entitlements and cohort slots.

### Checkout & Fulfillment Flow

1. **Initialize (`POST /api/paystack/initialize` or Server Action):**
   - Validates the product/offer (Personal Coaching tier, Dream Body cohort, Full Cookbook, Single Recipe, or Bundle).
   - For **Dream Body cohorts**, verifies `enrolledCount < maxSlots` and cohort status is `open`.
   - Creates a local `payments` row with status `pending` and a unique `reference`, storing the exact `amountMinor` (in kobo) and `currency` (`NGN`).
   - Calls Paystack `POST /transaction/initialize` with the reference and structured metadata.
2. **Webhook (`POST /api/paystack/webhook`):**
   - Verifies `x-paystack-signature` using HMAC SHA-512 with `PAYSTACK_SECRET_KEY`.
   - Handles `charge.success` **idempotently** inside a PostgreSQL transaction:
     - Locks the `payments` row by `reference`; if already `succeeded`, returns `200 OK` immediately.
     - Verifies paid `amount` and `currency` match the expected `payments` row.
     - Upserts the `users` record by normalized lowercase email.
     - For **Dream Body cohorts**: performs an atomic check/increment on cohort enrollment (`SELECT ... FOR UPDATE` on the cohort row) to guarantee slot limits are never oversold.
     - Inserts/updates rows in `entitlements` (and `cohort_enrollments` or `coaching_enrollments`).
     - Marks `payments.status = 'succeeded'` and logs an `activity_logs` entry.
     - Triggers Nodemailer receipt + magic-link sign-in email (for unauthenticated buyers).
3. **Callback Verification (`/checkout/callback`):**
   - When the user redirects back from Paystack, the server calls Paystack's verify endpoint and runs the same idempotent fulfillment function so the user never waits if the webhook arrives a few seconds later.

---

## 5. Media Storage (Cloudflare R2)

- **Public/CDN-Cached Content (via R2 custom domain):**
  - Landing page editorial imagery, recipe cover photos, and program cover images.
- **Protected / Member Media:**
  - Exercise demo videos/loops (short MP4/WebM clips) and Personal Coaching weekly check-in photos.
  - Uploaded directly from browser to R2 using short-lived **presigned PUT URLs** generated by `/api/uploads/presign` (admin-only for content; coaching members only for their own check-in photos).
  - Private check-in photos are served via short-lived **presigned GET URLs** accessible only to the owning member and admins.

---

## 6. Environment Variables (Required for Implementation)

```bash
# Database
DATABASE_URL=

# Better Auth
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

# Nodemailer (SMTP)
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=

# Paystack
PAYSTACK_SECRET_KEY=
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=

# Cloudflare R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=
```
