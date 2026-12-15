# System guide: how everything works, and what's left before launch

**Project:** Greenway Visa Center website and staff console

**Written:** 23 Nov 2026, after a full review of the code, the documents and the UI

**Who it's for:** the developer, and the owner where marked **[Owner]**. It explains the whole system in one place and links to the step-by-step guides.

| For…                                                        | Read                                                         |
| ----------------------------------------------------------- | ------------------------------------------------------------ |
| Step-by-step launch (accounts, DNS, Netlify, go-live checks) | [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md)                   |
| What staff can edit, roles, scope decisions                 | [BACKEND-PLAN.md](BACKEND-PLAN.md)                           |
| Editing the eligibility check (staff manual)                | [ELIGIBILITY-BUILDER-GUIDE.md](ELIGIBILITY-BUILDER-GUIDE.md) |
| Sinhala and Tamil (future)                                  | [LANGUAGE-IMPLEMENTATION.md](LANGUAGE-IMPLEMENTATION.md)     |

Prices are approximate and change; check each provider's pricing page before paying.

---

## Contents

1. [Where things stand](#1-where-things-stand)
2. [Everything left to do](#2-everything-left-to-do)
3. [Accounts and subscriptions](#3-accounts-and-subscriptions)
4. [How the system is built](#4-how-the-system-is-built)
5. [How deployment works](#5-how-deployment-works)
6. [The database](#6-the-database)
7. [Images](#7-images)
8. [How the system runs after launch](#8-how-the-system-runs-after-launch)
9. [Staff login and sessions](#9-staff-login-and-sessions)
10. [Security: what's in place and how it works](#10-security-whats-in-place-and-how-it-works)
11. [Email](#11-email)
12. [Privacy and data retention](#12-privacy-and-data-retention)
13. [Running it: daily, weekly, monthly](#13-running-it-daily-weekly-monthly)
14. [Costs](#14-costs)
15. [Known limitations and future work](#15-known-limitations-and-future-work)

---

## 1. Where things stand

- **All the code is built** (BACKEND-PLAN Phases 1–8). Type check, 24 unit tests and the production build pass (checked 23 Nov 2026).
- **A full review was done on 23 Nov 2026.** Bugs, layout issues and documentation were fixed on the branch `review-fixes` (merge it into `main` before deploying, see [§2](#2-everything-left-to-do)).
- **Nothing is live yet.** Launch waits for the business email, the paid hosting plan, a few pieces of content and the legal review.
- **No code changes are needed to launch.** What's left is accounts, configuration and content.

---

## 2. Everything left to do

In order. "Who" is **Owner** (business), **Dev** (developer) or **Both**.

### Before launch

| #   | Task                                                                                                                                                                                                                   | Who                   | Notes                                                                                                                                                                 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Merge `review-fixes` into `main`                                                                                                                                                                                       | Dev                   | `git checkout main && git merge review-fixes && git push`. Netlify deploys `main` to the live site.                                                                    |
| 2   | Business email on `greenwayvisacenter.lk` (`info@…` plus one address per staff member who signs in)                                                                                                                    | Owner                 | Google Workspace or Zoho Mail. [§3](#3-accounts-and-subscriptions)                                                                                                    |
| 3   | Move DNS to Cloudflare (free)                                                                                                                                                                                          | Both                  | Needed for Turnstile, email records and optional Cloudflare Access                                                                                                    |
| 4   | Netlify account (free plan), GitHub repository owned by the business                                                                                                                                                               | Owner                 | The free Netlify plan doesn't allow commercial sites                                                                                                                   |
| 5   | Production database on Neon (US East, Ohio), run migrations                                                                                                                                                                | Dev                   | [§6](#6-the-database)                                                                                                                                                 |
| 6   | Resend: verify `mail.greenwayvisacenter.lk`, create a sending key                                                                                                                                                      | Dev                   | Without this, visitors get no emails. [§11](#11-email)                                                                                                                |
| 7   | Cloudflare Turnstile: real keys                                                                                                                                                                                        | Dev                   | Development uses test keys that always pass                                                                                                                           |
| 8   | Netlify project, environment variables, domain, check the daily job                                                                                                                                                     | Dev                   | [§5](#5-how-deployment-works)                                                                                                                                         |
| 9   | Create the super admin; add staff; set up two-factor                                                                                                                                                                   | Both                  | [§9](#9-staff-login-and-sessions)                                                                                                                                     |
| 10  | Enter real content in the console: contact details, hours, notifications, IELTS batches, popup, FAQs, team, testimonials (with written permission)                                                                     | Owner + staff         | Sections without content hide themselves                                                                                                                              |
| 11  | Content a developer adds in code: **About page founding text**, **Terms fee and refund clause**, **13 destination photos** (South Korea, Austria and all 11 tourist countries), **a hero photo at least 2400 px wide** | Owner sends, Dev adds | The About and Terms pages still show `[…]` placeholders                                                                                                               |
| 12  | Eligibility check: press **Publish** once ("Original form"), confirm the budget amounts, add the nursing branch when consultants give the criteria                                                                     | Owner + staff         | [ELIGIBILITY-BUILDER-GUIDE.md](ELIGIBILITY-BUILDER-GUIDE.md)                                                                                                          |
| 13  | **Legal review** of the Privacy Policy and Terms against Sri Lanka's PDPA (No. 9 of 2022): retention period, that Google Workspace processes email outside Sri Lanka, consent wording                                                    | Owner + adviser       | Then update the dates in `lib/legal.ts` and remove the "Draft for review" note                                                                                        |
| 14  | Go-live checks on a computer **and** a phone                                                                                                                                                                           | Both                  | DEPLOYMENT-GUIDE Step 8. Include: upload a full-size **iPhone** photo in the console (checks the in-browser resize), and confirm emails reach Gmail's inbox, not Spam |
| 15  | Delete test enquiries, subscribers and batches made during checks                                                                                                                                                      | Dev                   |                                                                                                                                                                       |

### The first week after launch

| Task                                                                                                                                                         | Who   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| Uptime monitor on `https://greenwayvisacenter.lk/api/health` (UptimeRobot or Better Stack, free)                                                             | Dev   |
| Google Search Console: verify the domain, submit `sitemap.xml`                                                                                               | Dev   |
| Google Business Profile: set the website link                                                                                                                | Owner |
| Check the System page shows a recent "Daily clean-up job" run                                                                                                | Dev   |
| Optional: Cloudflare Access in front of `/admin` (strangers can't even see the login page)                                                                   | Dev   |
| Move any accounts still on a personal email to the business email ([BACKEND-PLAN §9.1](BACKEND-PLAN.md#91-accounts-created-with-a-personal-email-temporary)) | Both  |
| First backup restore drill on Neon                                                                                                                           | Dev   |

### Optional code improvements (not needed for launch)

Found in the review; low risk at this site's size.

| Item                                                                        | Why                                                                                     |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Content-Security-Policy header                                              | Extra protection against injected scripts. Other security headers are already in place. |
| End-to-end tests (Playwright) and a linter                                  | Catch regressions before deploying                                                      |
| Group two database writes into one batch in `saveInquiry` and "Add student" | A rare failure could leave a duplicate enquiry                                          |
| Lock the seat count when registering IELTS students                         | Two staff taking the very last seat at the same second could overbook                   |
| Validate the `kind` value in content actions                                | Tidiness; already permission-checked                                                    |

---

## 3. Accounts and subscriptions

**Rule for every account:** create it with the **business email**, turn on **two-factor authentication**, keep the login in a password manager, and give a second trusted person access.

| Service                                            | What it does here                                                | Plan                                   | Approx. cost                                                      | Who creates it                            |
| -------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------- |
| **Domain** `greenwayvisacenter.lk`                 | The website address                                              | Yearly, from the .lk registrar         | Yearly fee                                                        | Owner                                     |
| **Business email** (Google Workspace or Zoho Mail) | `info@…` inbox; owns all other accounts; receives enquiry alerts | Paid                                   | Workspace ≈ USD 7/user/month; Zoho Mail Lite ≈ USD 1–2/user/month | Owner                                     |
| **GitHub**                                         | Stores the code; Netlify deploys from it                          | Free                                   | —                                                                 | Owner (organisation), developer as member |
| **Netlify**                                         | Hosting, the daily job, logs                                     | **Free** (commercial use allowed; 300 credits/month) | Personal ≈ USD 9/month (1,000 credits) only if needed             | Owner                                     |
| **Neon**                                           | PostgreSQL database (US East), including uploaded images       | Free to start; Launch plan if needed   | Free → ≈ USD 19/month                                             | Dev, owned by business email              |
| **Resend**                                         | Sends all emails                                                 | Free to start                          | Free: ~3,000/month, **100/day**; Pro ≈ USD 20/month               | Dev                                       |
| **Cloudflare**                                     | DNS, Turnstile bot check, optional Access for `/admin`           | Free                                   | —                                                                 | Dev                                       |
| **Uptime monitor** (UptimeRobot / Better Stack)    | Alerts if the site goes down                                     | Free                                   | —                                                                 | Dev                                       |
| **Google Search Console**                          | Google indexing and search reports                               | Free                                   | —                                                                 | Dev                                       |
| Sentry _(optional)_                                | Error alerts                                                     | Free developer plan                    | —                                                                 | Dev                                       |

Current development accounts on a personal email move over without rebuilding anything ([BACKEND-PLAN §9.1](BACKEND-PLAN.md#91-accounts-created-with-a-personal-email-temporary)).

---

## 4. How the system is built

```
                    Visitors (phones, computers)              Staff
                               │                                │
                  https://greenwayvisacenter.lk          …/admin (login)
                               │                                │
        Cloudflare DNS ────────┴────────────────────────────────┘
        (Turnstile bot check runs in the visitor's browser)
                               │
                               ▼
        ┌──────────────────────────── Netlify ─────────────────────────────┐
        │  One Next.js 16 app, functions in US East (Ohio), free plan     │
        │  • Public pages: pre-built and cached, refreshed when staff save│
        │  • Server actions: forms (enquiry, eligibility, newsletter) and │
        │    every console action                                         │
        │  • Route handlers: /api/auth (login), /api/cron/daily,          │
        │    /api/health, /media/<id> (uploaded images), CSV exports      │
        │  • Daily job 00:05 Sri Lanka time (netlify/functions)           │
        └───────────────┬─────────────────────────────┬───────────────────┘
                        │                             │
                        ▼                             ▼
            Neon PostgreSQL (US East, Ohio)      Resend (email)
            enquiries · staff · sessions ·       staff alerts · visitor
            settings · content · images ·        confirmations · newsletter
            activity log · rate limits           confirmations · security alerts
```

- **One codebase, one deployment, one database.** No separate API server, no Redis, no CMS.
- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Zod 4, Drizzle ORM, Better Auth, React Email.
- **Where code lives:** public pages `app/(site)`, the eligibility check `app/eligibility`, the console `app/admin`, shared logic `lib/`, components `components/`, email templates `emails/`, database schema `lib/db/schema.ts`, migrations `drizzle/`.

---

## 5. How deployment works

### The flow

```
Developer pushes to GitHub
        │
        ├── branch "main"  ──► Netlify builds ──► PRODUCTION (greenwayvisacenter.lk)
        └── pull request   ► Netlify builds ──► DEPLOY PREVIEW (a …netlify.app address)
```

1. Netlify sees the push, runs `npm install` and `next build`.
2. The build pre-renders the public pages. They read settings and content from the database; if it can't be reached, they fall back to built-in defaults, so a build never fails because of the database.
3. If the build succeeds, the new version goes live in seconds. If it fails, the old version stays live.
4. Every deployment stays in Netlify's **Deploys** list; to roll back, open an earlier deploy and press **Publish deploy**.

### What's in the repository for this

| File             | What it sets                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `netlify.toml`   | The Netlify build (Node 22, `npm run build`); Netlify adds its Next.js adapter automatically                              |
| `netlify/functions/daily-cleanup.mts` | The daily job at `35 18 * * *` UTC = **00:05 Sri Lanka time**                                  |
| `middleware.ts`  | Demo password and the console redirect. Deliberately `middleware.ts`, not `proxy.ts`: see the comment at its top          |
| `vercel.json`    | Only used if the site ever moves to Vercel (Singapore functions, the same daily job)                                     |
| `next.config.ts` | Security headers, redirects for removed pages, the 4.5 MB upload limit                                                   |
| `.env.example`   | Every environment variable, with comments                                                                                |

### Environment variables (set in Netlify → Settings → Environment Variables)

| Variable                                                 | Purpose                                                       | Notes                                                                                                                                                              |
| -------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`                                           | Neon, **pooled** connection string                            | Production database only                                                                                                                                           |
| `BETTER_AUTH_SECRET`                                     | Signs sessions **and encrypts two-factor secrets**            | New random value for production. **Never change it after launch**: it signs everyone out and breaks every staff member's two-factor (each would need a 2FA reset). |
| `BETTER_AUTH_URL`, `APP_URL`                             | `https://greenwayvisacenter.lk`                               | Links in emails; login security checks                                                                                                                             |
| `HASH_SECRET`                                            | Scrambles IP addresses for rate limiting                      | Random                                                                                                                                                             |
| `CRON_SECRET`                                            | Protects the daily job                                        | Random; the Netlify scheduled function sends it                                                                                                                              |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Bot check                                                     | **Real** keys in production                                                                                                                                        |
| `RESEND_API_KEY`                                         | Sending email                                                 | Sending-only key                                                                                                                                                   |
| `EMAIL_FROM`                                             | `Greenway Visa Center <enquiries@mail.greenwayvisacenter.lk>` | Must be on the verified domain                                                                                                                                     |
| `EMAIL_REPLY_TO`                                         | `info@greenwayvisacenter.lk`                                  | Where visitors' replies go                                                                                                                                         |
| `STAFF_NOTIFY_EMAILS`                                    | Fallback alert recipients                                     | Optional; normally set in the console                                                                                                                              |

Generate random values with: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.

### Environments

|           | Development                                         | Preview (optional)       | Production                       |
| --------- | --------------------------------------------------- | ------------------------ | -------------------------------- |
| Where     | Your computer (`npm run dev`)                       | `…netlify.app` per branch | `greenwayvisacenter.lk`          |
| Database  | Dev Neon database (test data)                       | A Neon **branch**        | Production Neon database (clean) |
| Turnstile | Test keys                                           | Test keys                | Real keys                        |
| Email     | Resend test sender (only reaches the account owner) | Off                      | Verified domain                  |

**Never point your computer's `.env.local` at the production database**, except briefly for a one-off command (migrations, creating an admin), as shown in [§6](#6-the-database).

### Deploying a change after launch

1. Make the change on a branch; run `npm run typecheck`, `npm test`, `npm run build`.
2. Push the branch: check the Preview URL.
3. **If the change touches the database schema:** run the migration on production **before** merging ([§6](#6-the-database)).
4. Merge into `main`. Netlify deploys. Check the live site.

---

## 6. The database

### What's in it

| Table(s)                                                                 | Holds                                                                                                                    |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `inquiries`, `inquiry_events`                                            | Every enquiry (reference `GVC-1001`…), its status, assignee, notes and timeline                                          |
| `user`, `session`, `account`, `verification`, `two_factor`, `rate_limit` | Staff accounts, sign-ins, password hashes, encrypted 2FA secrets, login rate limits (Better Auth)                        |
| `site_settings`                                                          | Contact details, hours, key figures, alert recipients, system settings (retention, maintenance), content hand-over flags |
| `closures`                                                               | Office closures (Poya days, holidays)                                                                                    |
| `ielts_batches`                                                          | IELTS batches; seats used = enquiries marked _registered_                                                                |
| `eligibility_forms`                                                      | Eligibility check versions (draft, published, archived)                                                                  |
| `promotions`, `testimonials`, `team_members`, `faqs`                     | Website content                                                                                                          |
| `blog_posts`                                                             | Blog articles (Admin → Blog): drafts and published; covers are a site photo or an uploaded image                         |
| `media`                                                                  | Uploaded images ([§7](#7-images))                                                                                        |
| `newsletter_subscribers`                                                 | Sign-ups (pending, active, unsubscribed)                                                                                 |
| `audit_log`                                                              | Activity log, including security events                                                                                  |
| `rate_limits`                                                            | Form rate-limit counters (scrambled IPs, kept 1 day)                                                                     |

### Creating the production database

1. Neon → **New project** `greenway-production`, region **AWS US East 2 (Ohio)**, next to Netlify's free-plan servers.
2. Copy the **pooled** connection string (host contains `-pooler`). Password manager only; never commit it or paste it in chat.
3. Create the tables from your computer (PowerShell):
   ```powershell
   $env:DATABASE_URL="<production pooled string>"; npm run db:migrate; Remove-Item Env:DATABASE_URL
   ```
   Expect `migrations applied successfully!`. The 8 migrations in `drizzle/` run in order.

### Changing the schema later

```
edit lib/db/schema.ts → npm run db:generate → read the SQL in drizzle/ → npm run db:migrate (development)
→ test → commit → run db:migrate on PRODUCTION → then merge/deploy the code
```

Migrations are **not** run automatically by the Netlify build. That's deliberate: a failed migration can't take the site down mid-deploy, and you see exactly what runs.

### Backups

- Neon keeps a history and can **restore to any point in time** within the plan's window (short on Free, longer on paid plans).
- Uploaded images are in the database, so they're backed up with everything else.
- Do a **restore drill** after launch and every 6 months: Neon → Branches → create a branch from a past time → check the data → delete the branch.

### Performance notes

- The free Neon plan **pauses the database after a few idle minutes**; the first query afterwards takes a moment longer. Public pages are cached, so visitors rarely notice. Upgrade if the console feels slow first thing.
- The site's server code (Netlify, free plan: Ohio) and the database (Neon US East, Ohio) are in the same place, so each query is a few milliseconds away.

---

## 7. Images

There are two kinds.

### 1. Images in the code (hero photos, destination photos, blog covers)

- Live in `public/images/` and are imported in `lib/site.ts`, `lib/blog.ts`, `lib/services.ts`.
- Served through **`next/image`**: Netlify resizes each one for the visitor's screen, converts it to modern formats (WebP/AVIF) and caches it on its CDN.
- To add or replace one (e.g. a destination photo): put the file in `public/images/destinations/`, import it in `lib/site.ts`, set `image: { src, position }` on that destination, deploy.
- Size guide: **landscape, at least 1600 px wide** for cards; **at least 2400 px wide** for full-width heroes (the current office hero is 1360 px and looks soft on large screens).

### 2. Images staff upload (popup, team photos, testimonial photos)

```
Staff picks a photo in the console
   │  (over 3 MB? the browser shrinks it to ≤2400 px JPEG first, Netlify accepts about 4.5 MB of file per request)
   ▼
Server (lib/media.ts): accepts JPG/PNG/WebP ≤4 MB → sharp: rotate upright, resize to fit 1600×1600,
convert to WebP (≈50–250 KB), strip all metadata (camera details, GPS location)
   ▼
Stored in the `media` table → served at /media/<id> with a 1-year cache
   ▼
Shown through next/image (resized per screen, cached on Netlify's CDN)
```

- **Alt text** (a short description) is asked for on upload, for screen readers.
- **Replacing or removing** a photo deletes the old one if nothing else uses it; the daily job also removes uploads that were never used.
- **Storage:** about 0.1–0.3 MB each. A few hundred photos fit comfortably in Neon's free storage. If volume ever grows a lot, the storage can move to Netlify Blobs or Cloudflare R2 without changing the console screens.
- Each image's address never changes after upload (a new upload gets a new address), which is why it can be cached for a year safely.

---

## 8. How the system runs after launch

### A visitor's page view

1. The page comes from Netlify's cache (fast). It was built from the latest saved settings and content.
2. When staff **save** something in the console, the matching cache is cleared and the pages are rebuilt on the next visit. **Changes appear within seconds.** No deploy, no developer.
3. Date-based things (closures, IELTS batches, scheduled popups) also refresh **at least hourly**, and the **daily job at 00:05** refreshes them at midnight so "Closed today" and "Next batch" switch on time.
4. **Festival themes** (Console → Festival themes) work like scheduled popups: the visitor's browser checks today's Sri Lanka date and shows the festival that's on, so themes start and stop on the right day by themselves, every year.

### Festival themes

- **Where:** Console → **Festival themes** (staff who can manage promotions and content). Today: **Christmas** (snow, lights, snowy footer, festive stamp, Santa hat, snowflake surprise, stars) and **New Year** (gold confetti, gold lights, firework, stars, stamp).
- **Each festival:** an on/off switch, yearly dates (a window can cross New Year, e.g. 31 Dec – 2 Jan), a tick box for each effect, and the greeting bar's text and link (`{year}` shows the coming year). If two windows overlap, the shorter one shows.
- **Preview:** the Preview button opens the website with that theme in your browser only (it uses the saved settings; "End the preview" on the page returns to normal).
- **Visitors:** a small button at the bottom left turns the moving effects off (remembered on that device). Visitors whose device asks for reduced motion get still decorations only. The greeting bar can be closed.
- **Speed:** no festive code is downloaded unless a festival is on.
- **Adding a festival** (developer, about a day each): add it to `lib/festivals.ts`, add its artwork in `components/festive/themes/`, and register it in `components/festive/festival-provider.tsx`. Ideas: Thai Pongal, Independence Day, Sinhala & Tamil New Year, Vesak, Ramadan and the Eids, Deepavali.
4. Popups and the top banner check their start/end times **in the visitor's browser**, so they switch on and off exactly on time even on a cached page.
5. **If the database is down**, pages use the built-in defaults (contact details, hours, FAQs, the original eligibility form) instead of breaking.

### Someone sends the contact form or eligibility check

```
Browser: Turnstile check (usually invisible) + hidden honeypot field
   ▼
Server action, in order:
   honeypot filled? → pretend success, save nothing (bots)
   validate every field (Zod)              → errors shown next to the fields
   maintenance mode on?                     → "please WhatsApp or call us"
   rate limit: 5 per 10 minutes per IP per form
   Turnstile token verified with Cloudflare
   3 enquiries per hour per phone number
   eligibility: re-check answers against the LIVE form (never trusts the browser's result)
   ▼
Saved in the database with a reference (GVC-1234) → visitor sees the reference
   ▼
After the response is sent (never slows the visitor down):
   staff alert email (recipients from Site settings → Notifications)
   confirmation email to the visitor, if they gave an email address
```

If saving fails, the form keeps what they typed and offers WhatsApp. If an email fails, the enquiry is still saved, and the failure appears in Netlify's logs and in Resend.

### Staff work the enquiry

Console → **Inquiries**: filter, open, WhatsApp/Call/Email buttons, status (New → Contacted → In progress → Closed with a reason), assign, notes, timeline, earlier enquiries from the same number. The first status change counts as the first reply for the "average first reply" figure on the Dashboard.

### The daily job (00:05 Sri Lanka time)

`/api/cron/daily`, called once a day by the Netlify scheduled function `netlify/functions/daily-cleanup.mts` with the `CRON_SECRET`:

1. Privacy clean-up ([§12](#12-privacy-and-data-retention)).
2. Refreshes closures, IELTS and promotions so date changes show at midnight.
3. Records the run; the **System** page shows when it last ran.

### Health and monitoring

- `/api/health` returns `{"ok":true}` when the site and database respond (and reveals nothing else). Point the uptime monitor at it.
- **System** page (super admin): database, email, Turnstile, staff login and daily job status, a test email button, retention settings, maintenance mode, clear cache.
- Netlify → **Logs** for errors; Resend → **Emails** for delivery.

---

## 9. Staff login and sessions

### Accounts and roles

- **No public sign-up.** The first account is a **super admin** created by a script on the developer's computer; everyone else is added in **Staff**.
- Four roles:

| Role               | Who                         | Can                                                                       |
| ------------------ | --------------------------- | ------------------------------------------------------------------------- |
| **Super admin**    | Developer                   | Everything, including the System page and managing admins                 |
| **Admin**          | Owner / office manager      | Everything except technical settings and super admin accounts             |
| **Consultant**     | Visa consultants            | Enquiries and IELTS registrations                                         |
| **Content editor** | Whoever updates the website | Website content and settings; **no access to enquiries or personal data** |

- Admins can't create, change or remove admins or super admins. There's always at least one super admin.

### A staff member's day

```
Morning: open greenwayvisacenter.lk/admin
   ▼
Email + password (+ the usual invisible bot check)
   ▼
Two-factor code from the authenticator app
   (required for super admins and admins; optional for others;
    skipped on a device they ticked "Trust this device for 30 days" on)
   ▼
Signed in until MIDNIGHT (Sri Lanka time)
   • 10 minutes before, the console shows "You'll be signed out at 12:00 AM"
   • at midnight every open console tab goes to the login page
     ("You were signed out at the end of the day")
   • using the console doesn't extend the session
   ▼
Next morning: sign in again
```

**The exact rule** (`lib/staff-session.ts`): a session ends at the **next midnight in Sri Lanka** or **16 hours after sign-in**, whichever comes first. Someone signing in after 11 PM still gets an hour. Signing out manually ends it immediately.

> To change the times (e.g. sign everyone out at 8 PM), edit `nextColomboMidnight`/`MAX_SESSION_HOURS` in `lib/staff-session.ts`; the tests in `tests/staff-session.test.ts` show the expected behaviour.

### First sign-in for a new staff member

1. An admin adds them in **Staff** and gets a **temporary password** (shown once). Give it to them in person or by phone, not by email.
2. They sign in, must **set their own password** (12+ characters), and, for admins, **set up two-factor** (scan a QR code in Google Authenticator, Microsoft Authenticator or similar) and **save the backup codes**.
3. Until that's done, the console shows only **My account**.

### When something goes wrong

| Situation                   | What to do                                                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Forgot password             | An admin uses **Staff → Reset password** (new temporary password; they're signed out everywhere). There's no "forgot password" email on purpose.  |
| Lost phone (2FA)            | Sign in with a **backup code**, then set two-factor up again. No codes left? An admin uses **Staff → Reset two-factor**.                          |
| A super admin is locked out | On the developer's computer: `scripts/create-super-admin.ts reset-password` or `reset-2fa` against production (DEPLOYMENT-GUIDE, Useful commands) |
| Someone leaves              | **Staff → Disable** (or Remove): signed out everywhere **immediately** and can't sign in again. Their enquiries and history stay.                 |
| A laptop is lost or stolen  | **Staff → Sign out everywhere** for that person, then reset their password                                                                        |
| "Too many attempts"         | Login rate limit; wait a minute                                                                                                                   |

---

## 10. Security: what's in place and how it works

### Staff accounts

| Protection                     | How it works                                                                                                                                                          |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Strong password storage        | Passwords are hashed with **scrypt** (Better Auth); nobody can read them, including the developer                                                                     |
| Minimum 12-character passwords | Enforced when setting or changing a password                                                                                                                          |
| No public sign-up              | Disabled in `lib/auth.ts`; the auth library's own admin endpoints are switched off too, so staff management only goes through our permission-checked actions          |
| Two-factor authentication      | Authenticator app (TOTP) + 8 one-time backup codes; **required** for super admins and admins; the secrets are **encrypted** in the database with `BETTER_AUTH_SECRET` |
| Bot check on login             | Cloudflare Turnstile                                                                                                                                                  |
| Login rate limiting            | Stored in the database (works on serverless): 30 requests a minute overall plus a stricter built-in limit on sign-in attempts                                         |
| Failed sign-in alerts          | 5 failures for one email within 15 minutes → every super admin gets an email, and it's recorded in the security log                                                   |
| Short sessions                 | End at midnight; not extended by use ([§9](#9-staff-login-and-sessions))                                                                                              |
| Session cookie                 | `HttpOnly` (scripts can't read it), `Secure` (HTTPS only), `SameSite=Lax` (not sent with cross-site form posts)                                                       |
| Instant lock-out               | Disabling a user or resetting their password deletes all their sessions; every request re-checks that the account is still active                                     |
| Forced password change         | New and reset accounts must set their own password before using the console                                                                                           |

### Permissions

- Every console **page** checks the role (`requirePermission`), every **action** checks again on the server (`assertPermission`), and CSV exports check too. Hiding a button in the browser is only a convenience; the server always decides.
- `proxy.ts` redirects people without a session cookie to the login page. That's a convenience, not the security check.
- Content editors never receive enquiry data, not even on the Dashboard.

### Public forms

| Layer                                                | Stops                                                                        |
| ---------------------------------------------------- | ---------------------------------------------------------------------------- |
| Hidden honeypot field                                | Simple bots (they get a fake "success"; nothing saved)                       |
| Cloudflare Turnstile                                 | Automated submissions; usually invisible to people                           |
| Rate limit per IP (5 per 10 min per form)            | Floods. IPs are stored only as a scrambled one-way hash, deleted after a day |
| 3 enquiries per hour per phone number                | Repeated submissions with different IPs                                      |
| Server-side validation (Zod) of every field          | Bad or malicious input                                                       |
| Eligibility answers re-checked against the live form | Faked results                                                                |
| Maintenance mode                                     | Pauses all forms during database work                                        |

### The application in general

| Area                       | Protection                                                                                                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTTPS                      | Automatic certificates (Netlify); `Strict-Transport-Security` tells browsers to always use HTTPS                                                                                             |
| Security headers           | `X-Content-Type-Options: nosniff`, `X-Frame-Options` (no framing by other sites; `DENY` on the console), `Referrer-Policy`, `Permissions-Policy` (no camera, microphone, location, payment) |
| Console pages              | `Cache-Control: no-store` (never stored in shared caches) and `noindex` (kept out of search engines); `/admin` isn't listed in robots.txt so it isn't advertised                            |
| SQL injection              | All queries go through Drizzle with parameters; the only raw SQL values are validated numbers                                                                                               |
| Cross-site scripting       | React escapes all text; structured data for Google escapes `<`; emails are built with React Email, which escapes visitor input                                                              |
| Cross-site request forgery | Next.js server actions check the request's origin; Better Auth checks origins; cookies are `SameSite=Lax`                                                                                   |
| Open redirects             | After login, only `/admin…` addresses are followed                                                                                                                                          |
| CSV exports                | Cells starting with `= + - @` are neutralised so a malicious name can't run a formula in Excel                                                                                              |
| Uploads                    | Only JPG/PNG/WebP up to 4 MB; every image is **re-encoded** (nothing in the original file survives, including GPS location); served as WebP with `nosniff`                                  |
| Secrets                    | Only in environment variables; `.env.local` is git-ignored; the daily job needs `CRON_SECRET`; `/api/health` reveals nothing                                                                |
| Newsletter links           | 192-bit random tokens; confirming or unsubscribing needs a button press, so email scanners can't trigger them                                                                               |
| Activity log               | Who changed what and when; sign-ins, failures and password/2FA changes in a separate security view (super admins)                                                                           |

### Not in place yet (optional)

- **Content-Security-Policy** header (limits which scripts can run).
- **Cloudflare Access** in front of `/admin` (recommended in the first week).
- **Automated dependency updates** (e.g. GitHub Dependabot). Until then, run `npm audit` and update packages monthly.

---

## 11. Email

### What the system sends

| Email                         | To                                                              | When                            | Template                                                                                                                                                                   |
| ----------------------------- | --------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New enquiry alert             | Staff (Site settings → Notifications, or `STAFF_NOTIFY_EMAILS`) | Every enquiry                   | `emails/new-inquiry.tsx`: details, eligibility answers, **WhatsApp** and **Open in console** buttons. Pressing Reply answers the visitor directly when they gave an email. |
| "We've received your enquiry" | The visitor                                                     | Only if they gave an email      | `emails/inquiry-received.tsx`: reference, when they'll hear back, WhatsApp/phone, hours                                                                                    |
| Confirm newsletter            | The person signing up                                           | Footer sign-up                  | `emails/confirm-subscription.tsx`: "Yes, subscribe me" button (valid 7 days)                                                                                               |
| Security alert                | All super admins                                                | 5 failed sign-ins in 15 minutes | Plain text                                                                                                                                                                 |
| Test email                    | Whoever presses it                                              | System page                     | —                                                                                                                                                                          |

All are sent by `lib/mailer.ts`: through **Google Workspace** (the `inquiry@` mailbox, over SMTP) when `SMTP_USER` and `SMTP_PASS` are set, otherwise through **Resend** when `RESEND_API_KEY` is set, otherwise skipped (enquiries are still saved). Sending happens after the visitor's response, so a slow or failing email never affects them. Full setup: [GO-LIVE.md, Step 3](GO-LIVE.md#step-3-email-sending).

### What needs to be done (Resend; for Google Workspace see GO-LIVE.md)

1. **Business email exists** (`info@…`), with its own DNS records (MX, SPF, DKIM) from Google Workspace or Zoho.
2. **Resend domain:** add **`mail.greenwayvisacenter.lk`** (a subdomain keeps any sending problems away from the main inbox's reputation). Add exactly the DNS records Resend shows, in Cloudflare as **DNS only**. Wait for **Verified**.
3. **DMARC** record if the email provider didn't add one:
   `_dmarc.greenwayvisacenter.lk  TXT  "v=DMARC1; p=none; rua=mailto:info@greenwayvisacenter.lk"`. After a few weeks of clean sending, change `p=none` to `p=quarantine`.
4. **Netlify variables:** `RESEND_API_KEY` (sending-only key), `EMAIL_FROM="Greenway Visa Center <enquiries@mail.greenwayvisacenter.lk>"`, `EMAIL_REPLY_TO=info@greenwayvisacenter.lk`.
5. **Console:** Site settings → **Notifications**: add `info@…` and the office manager.
6. **Test:** System → send test email; a real enquiry with a personal Gmail address. Check both arrive in the **inbox**, not Spam.

> Until the domain is verified, Resend's test sender only delivers to the Resend account owner. **Don't launch before step 2.**

### Limits to watch

- Google Workspace: about **2,000 emails a day** per mailbox. Website emails appear in the mailbox's **Sent** folder. If its normal password changes, its App password stops working: make a new one and update `SMTP_PASS`. The System page's test email shows Google's reason when sending fails.
- Resend free plan: **100 emails a day**, ~3,000 a month. Each enquiry uses 1–2 emails (alert + confirmation). Around **50 enquiries in one day** reaches the limit; after that emails stop until the next day (enquiries are still saved). Upgrade to Pro before a big ad campaign.
- Resend → **Emails** shows every message and whether it was delivered, bounced or marked as spam.

### Sending newsletters

Not built into the console. For now: **Newsletter → Export CSV** (confirmed subscribers, with each person's unsubscribe link) and send with **Resend Broadcasts** or another tool. Unsubscribes made in that tool don't sync back automatically, so remove those people in the console too. The code already has `listUnsubscribeHeaders()` (in `lib/newsletter.ts`) for one-click unsubscribe if sending is built later.

---

## 12. Privacy and data retention

The daily job deletes automatically (rules shown on the System page and in the Privacy Policy):

| Data                                                | Deleted                                                                          |
| --------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Closed** enquiries                                | After the retention period (default **3 years**, set on System) with no activity |
| Enquiries **never closed**                          | After **twice** the retention period with no activity                            |
| Unconfirmed newsletter sign-ups                     | 30 days after the last confirmation email                                        |
| Unsubscribed addresses                              | After 1 year                                                                     |
| Activity log                                        | After 1 year                                                                     |
| Expired sessions, login tokens, rate-limit counters | Daily                                                                            |
| Unused uploaded images                              | After 1 day                                                                      |

"Activity" means the enquiry changed or someone added a note to it.

- **Privacy requests** ("delete my data"): Inquiries → open → **Delete** (Admins), Newsletter → **Remove**. The activity log keeps a note that it happened, without personal details.
- **Where data is stored:** the database in the United States (Neon, Ohio); the site's server code runs there too (Netlify); email goes through Google Workspace (Google's servers, outside Sri Lanka); Turnstile runs on Cloudflare's network. (Updated 3 Dec 2026 for the move to Netlify.) The Privacy Policy says this; the legal adviser should confirm it.
- **Consent:** the contact form has an unticked consent box; the eligibility check shows consent wording next to the submit button.

---

## 13. Running it: daily, weekly, monthly

| When           | Who                    | Task                                                                                                                          |
| -------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Every morning  | Staff                  | Sign in; work **Needs attention** on the Dashboard (enquiries still New after 24 hours, batches starting soon, popups ending) |
| Every day      | Staff                  | Move enquiries through their statuses and **close** finished ones with a reason (this drives retention and reports)           |
| As needed      | Content editor / Admin | Closures for Poya days and holidays, IELTS batches, the popup, FAQs, team, testimonials                                       |
| Weekly         | Super admin            | System page all green; Activity log → Sign-ins & security for anything unusual                                                |
| Monthly        | Developer              | `npm audit` and package updates on a branch → Preview → deploy; check Resend and Neon usage                                   |
| Every 6 months | Developer              | Backup restore drill; review staff accounts (remove people who left)                                                          |
| Yearly         | Owner                  | Renew the domain; re-check the Privacy Policy with the adviser                                                                |

---

## 14. Costs

| Item                                     | Monthly (approx.)                                               |
| ---------------------------------------- | --------------------------------------------------------------- |
| Netlify (free plan)                    | USD 0                                                          |
| Business email                           | USD 2–7 per mailbox                                             |
| Neon, Resend, Cloudflare, uptime monitor | Free at launch                                                  |
| **Total at launch**                      | **The business email only** (≈ USD 2–7 per mailbox), plus the yearly domain fee |
| Later, if needed                         | Netlify Personal ≈ USD 9; Neon Launch ≈ USD 19; Resend Pro ≈ USD 20 (over 100 emails/day) |

---

## 15. Known limitations and future work

| Item                                 | Status                                                                                                            |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Sinhala and Tamil                    | Planned ([LANGUAGE-IMPLEMENTATION.md](LANGUAGE-IMPLEMENTATION.md)); console content will need per-language fields |
| Sending newsletters from the console | Not built; export + Resend Broadcasts for now                                                                     |
| Blog editing in the console          | Optional later phase; articles are in `lib/blog.ts`                                                               |
| Online appointment booking           | Not built; "Book a free consultation" goes to the contact section                                                 |
| Instant WhatsApp alerts to staff     | Not built; needs the WhatsApp Business API and Meta verification                                                  |
| Visitor analytics                    | Not added; Cloudflare Web Analytics (free) or Plausible later (update the Privacy Policy's cookies section)                      |
| Password reset by email              | Deliberately not offered; admins reset passwords                                                                  |
| Service and destination page text    | In code (`lib/services.ts`, `lib/destinations.ts`); a developer edits it                                          |
