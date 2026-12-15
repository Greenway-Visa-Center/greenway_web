# Greenway Visa Center — website and staff console

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Zod 4 · Drizzle ORM on Neon Postgres · Better Auth · Google Workspace SMTP or Resend · Cloudflare Turnstile.

## Run it

1. Install Node.js 20.9+ (LTS) from https://nodejs.org
2. Copy `.env.example` to `.env.local` and fill it in (at least `DATABASE_URL`, `BETTER_AUTH_SECRET`, `HASH_SECRET`).
3. In this folder:

   ```bash
   npm install
   npm run db:migrate   # create the tables in DATABASE_URL
   npm run dev
   ```

4. Open http://localhost:3000. For the staff console, create the first account:

   ```bash
   npx tsx --env-file=.env.local scripts/create-super-admin.ts create you@example.com "Your Name"
   ```

   then sign in at http://localhost:3000/admin with the temporary password it prints.

## Checks

| Command | What it does |
| --- | --- |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests (eligibility rules, phone numbers, hours, IELTS wording, staff session times, demo password, blog articles, destination videos) |
| `npm run build` | Production build (run before every deployment) |

## Pages

| Route | What it is |
| --- | --- |
| `/` | Home: hero, quick paths, services, destinations, IELTS, testimonials, FAQs |
| `/services`, `/services/[slug]` | Student, tourist and visitor visas, IELTS preparation, support services |
| `/destinations`, `/destinations/[slug]` | 7 study destinations and 11 tourist destinations |
| `/contact` | Contact page and enquiry form (`?service=` preselects a service; IELTS shows a batch picker) |
| `/eligibility` | Eligibility check built in the console (`?goal=study\|travel\|visit` or any link name preselects step 1) |
| `/blog`, `/blog/[slug]` | Articles |
| `/privacy`, `/terms` | Legal pages |
| `/newsletter/confirm`, `/newsletter/unsubscribe` | Double opt-in and unsubscribe |
| `/admin` | Staff console (login, 2FA, roles; see below) |
| `/api/health` | Health check for uptime monitors |
| `/api/cron/daily` | Daily clean-up job (Netlify scheduled function, 00:05 Sri Lanka time) |

## Staff console

Dashboard · Inquiries · IELTS batches · Eligibility check · Promotions · Website content · Blog · Newsletter · Site settings · Staff · Activity log · System.
Four roles (super admin, admin, consultant, content editor); permissions are in `lib/roles.ts` and checked by every server action.

## Where things live

- `app/globals.css`: design tokens ("Calm Passport"), exposed to Tailwind through `@theme`
- `lib/site.ts`, `lib/services.ts`, `lib/destinations.ts`: content that stays in code
- `lib/blog.ts`: the original articles, shown until staff start managing the blog in Admin → Blog (then `lib/blog-store.ts` reads them from the database)
- `lib/settings/`, `lib/cms/`, `lib/eligibility-*.ts`, `lib/ielts.ts`: content staff edit in the console, with defaults in code
- `lib/db/schema.ts`: database tables (migrations in `drizzle/`)
- `app/actions.ts`: public form actions (enquiry, eligibility, newsletter)
- `app/admin/(console)/*/actions.ts`: console actions
- `lib/auth.ts`, `lib/auth-guard.ts`: staff login and permission checks

## Documentation

- [docs/SYSTEM-GUIDE.md](docs/SYSTEM-GUIDE.md): **start here**: how everything works (deployment, database, images, staff sessions, security, email) and everything left to do before launch
- [docs/BACKEND-PLAN.md](docs/BACKEND-PLAN.md): agreed scope, what staff can edit, roles, build order
- [docs/BACKEND-IMPLEMENTATION.md](docs/BACKEND-IMPLEMENTATION.md): how the core backend parts were built
- [docs/DEMO-DEPLOYMENT.md](docs/DEMO-DEPLOYMENT.md): a private, password-protected demo on free plans for the owner to try before launch (`DEMO_MODE`)
- [docs/DEPLOYMENT-GUIDE.md](docs/DEPLOYMENT-GUIDE.md): accounts, costs, DNS, database, email, hosting, go-live checks
- [docs/ELIGIBILITY-BUILDER-GUIDE.md](docs/ELIGIBILITY-BUILDER-GUIDE.md): staff guide to the eligibility check builder
- [docs/LANGUAGE-IMPLEMENTATION.md](docs/LANGUAGE-IMPLEMENTATION.md): plan for Sinhala and Tamil (the site is English-only for now)

## Status

All development phases (1–8) are built and tested locally. Deployment is on hold until the business email and paid accounts are ready (see the deployment guide).
