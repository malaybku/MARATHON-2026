# MARATHON-2026 — BANKURA MORNING WALKERS GROUP

Premium marathon event website & registration management system for **MARATHON-2026**, organized by **BANKURA MORNING WALKERS GROUP**, Bankura, West Bengal, India.

> Run for Fitness. Run for Unity. Run for Bankura.

## Tech Stack

- **Next.js 15** (App Router, Server Components, Route Handlers, Server Actions)
- **TypeScript**, **Tailwind CSS**, **Framer Motion**, **shadcn-style UI**, **Lucide**
- **Supabase** — PostgreSQL, Auth (email/password + RLS-backed RBAC), Storage (private buckets), Row Level Security
- **React Leaflet + OpenStreetMap + OSRM** — animated interactive route map with verified road geometry
- **@react-pdf/renderer** (registration receipts), **PDFKit + Noto Sans Bengali** (official Bengali form PDF)
- **QRCode** (verification QR), **ExcelJS** (Excel export), **Recharts** (admin analytics), **Resend** (email)

## Features

- Cinematic animated landing page (hero, countdown, about, highlights) — all content driven by the database
- **Interactive route map** with animated runner, directional arrows, start/finish markers, route timeline, fullscreen mode and distance. Route follows **real OSRM road geometry** between verified OpenStreetMap anchors; unverified hamlet waypoints are clearly labelled **PROVISIONAL** and admin-editable
- **Online registration**: 5-step form (participant, contact, race, declaration with the official Bengali waiver text, minor/guardian consent), signature pad, passport photo, age proof & guardian ID uploads
- **Offline registration**: download the official Bengali form (DOCX/PDF), print, fill, sign, scan and upload
- Atomic **Registration ID** (`BMWM26-00001`) and **BIB** (`BMW-1001`) allocation via PostgreSQL functions — safe under concurrency, configurable prefixes
- **PDF receipts** with QR verification code, print-friendly success page, public **verify registration** page (limited fields only)
- **Admin console** (`/admin`): dashboard with charts, participant management (search/filter/pagination/edit/approve/reject/BIB assignment), document viewer via signed URLs, payment recording, reports & CSV/Excel exports, gallery manager, event & route settings, admin account management, audit trail
- **Security**: RLS on every table, private storage buckets with authorized signed downloads, server-only service-role key, no public read of participants/GIDs/medical data, role-based server-side checks
- Email notifications (Resend) for registration confirmation, admin alerts and status changes — degrades gracefully when not configured

## Project Structure

```
src/
├── app/
│   ├── (public)/          # landing, about, route, registration, gallery, contact, verify
│   ├── admin/             # login + (protected) dashboard, participants, payments, reports, gallery, settings
│   └── api/               # registration, receipts, documents, verify, exports, forms
├── components/            # ui, layout, landing, registration, route-map, admin
├── lib/                   # supabase clients, auth, validations, services, pdf, storage, email, admin actions
├── types/
└── middleware.ts          # Supabase session refresh + admin route protection
supabase/
├── migrations/            # 0001_init.sql (schema), 0002_policies.sql (RLS + storage)
└── seed.sql               # default event, route, counters, settings
```

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run the SQL in order in the SQL Editor:
   - `supabase/migrations/0001_init.sql`
   - `supabase/migrations/0002_policies.sql`
   - `supabase/seed.sql`
3. Note the **Project URL**, **anon key** and **service_role key** (Settings → API).

### 2. Environment

```bash
cp .env.example .env.local
```

Fill in:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service key (never exposed to the browser) |
| `NEXT_PUBLIC_APP_URL` | Public URL of the app (used in emails & QR codes) |
| `RESEND_API_KEY` | Optional — email notifications |
| `ADMIN_ALERT_EMAIL` | Optional — new-registration alerts |
| `ADMIN_SETUP_SECRET` | Secret for the super-admin bootstrap script |

### 3. Create the first Super Admin

```bash
npm install
npx next build            # or npm run dev for development
node scripts/create-super-admin.mjs \
  --email you@example.org --password 'Strong#Pass1' \
  --name 'Your Name' --secret <ADMIN_SETUP_SECRET>
```

Sign in at `/admin/login`. Manage further admin accounts in **Settings → Admin Accounts** (Super Admin only). Users can never self-assign roles — role changes require a Super Admin, enforced by RLS.

### 4. Configure the event (important)

Before opening registration, go to **/admin/settings** and set:

- **Event date, reporting time, fees, minimum age** — intentionally *not* pre-filled anywhere in the code; the organizers enter the official values
- **Race categories** — left empty by design (the site shows "to be announced" until configured); add the official categories, comma separated
- **Registration open** toggle
- **Route locations** — verify/correct the provisional coordinates on the map; the route is labelled PROVISIONAL until confirmed

## Local Development

```bash
npm run dev        # http://localhost:3000
npm run typecheck  # strict TypeScript check
npm run build      # production build
```

## Deployment

**Vercel (recommended)**

1. Push this repository to GitHub and import it in Vercel.
2. Add all environment variables from the table above (`NEXT_PUBLIC_APP_URL` = your production URL).
3. Deploy. Next.js middleware and route handlers run on the Node runtime automatically.

**Docker / self-hosted**

```bash
npm ci && npm run build && npm start   # serves on PORT (default 3000), behind your TLS proxy
```

**Post-deploy checklist**

- [ ] Run the three SQL files in the Supabase project
- [ ] Create the Super Admin with the bootstrap script
- [ ] Configure event settings & race categories, then open registration
- [ ] Verify route waypoints on the map and clear the provisional status
- [ ] Send a test registration; download the receipt; verify via QR
- [ ] Configure Resend + `ADMIN_ALERT_EMAIL` for notifications

## Registration IDs & BIBs

Allocated **inside PostgreSQL** (`allocate_registration_id` / `allocate_bib`) with `UPDATE … RETURNING` on a per-event counter row — atomic, duplicate-free and safe with concurrent registrations. Prefixes are configurable per event in `registration_counters`; BIB assignment mode (automatic vs. on-approval) is configurable in Settings.

## Security Notes

- `SUPABASE_SERVICE_ROLE_KEY` is used exclusively in server code (`server-only` modules); it is never bundled for the browser
- Participant documents live in **private** Storage buckets; downloads go through an authorized API route that issues short-lived signed URLs to staff roles only
- Public verification exposes only: registration ID, name, BIB, category and status
- Audit log records status changes, edits, payments and admin creation
