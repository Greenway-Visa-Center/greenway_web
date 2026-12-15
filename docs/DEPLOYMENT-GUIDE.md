# Deployment and launch guide

**Project:** Greenway Visa Center website and staff console
**Status (3 Dec 2026):** everything is built and running as a private demo ([DEMO-DEPLOYMENT.md](DEMO-DEPLOYMENT.md)). Business email (Google Workspace) and Cloudflare DNS are already in place. **Hosting: Netlify's free plan** (decided 3 Dec 2026; it allows commercial sites, unlike Vercel's free plan). The domain still shows the old website until the [switch](#switching-the-domain-from-the-old-website).
**Who this is for:** whoever puts the site live (the developer), and the owner who sets up the accounts. Owner-only steps are marked **[Owner]**.
**How everything works** (deployment, database, images, staff sessions, security, email) and the full to-do list: [SYSTEM-GUIDE.md](SYSTEM-GUIDE.md).
**Demo first?** A private copy for the owner to try on free plans is set up separately: [DEMO-DEPLOYMENT.md](DEMO-DEPLOYMENT.md). The real deployment below is a new setup: **never set `DEMO_MODE` or `DEMO_PASSWORD` here**, and don't reuse the demo's database or secrets.

Prices below are approximate and change often. Check each provider's pricing page before signing up.

---

## Contents

1. [What's left before launch, at a glance](#1-whats-left-before-launch-at-a-glance)
2. [Accounts and subscriptions](#2-accounts-and-subscriptions)
3. [Step 1: Business email](#step-1-business-email-owner)
4. [Step 2: Domain and DNS](#step-2-domain-and-dns)
5. [Step 3: Production database](#step-3-production-database)
6. [Step 4: Email sending (Resend)](#step-4-email-sending-resend)
7. [Step 5: Bot protection (Cloudflare Turnstile)](#step-5-bot-protection-cloudflare-turnstile)
8. [Step 6: Hosting (Netlify)](#step-6-hosting-netlify), then [Switching the domain from the old website](#switching-the-domain-from-the-old-website)
9. [Step 7: First-time setup on the live site](#step-7-first-time-setup-on-the-live-site)
10. [Step 8: Go-live checks](#step-8-go-live-checks)
11. [Step 9: After launch](#step-9-after-launch)
12. [Content and business tasks still open](#content-and-business-tasks-still-open)
13. [Future features (not built)](#future-features-not-built)
14. [Environment variables reference](#environment-variables-reference)
15. [Useful commands](#useful-commands)
16. [Troubleshooting](#troubleshooting)

---

## 1. What's left before launch, at a glance

| #   | Task                                                                           | Who               | Time                                                                     |
| --- | ------------------------------------------------------------------------------ | ----------------- | ------------------------------------------------------------------------ |
| 1   | Business email (e.g. `info@greenwayvisacenter.lk`)                             | Owner             | **Done**: Google Workspace is set up on the domain (checked 26 Nov 2026) |
| 2   | Netlify account (free plan), created with the business email                   | Owner             | 15 min                                                                   |
| 3   | Domain DNS on Cloudflare                                                       | Developer + owner | **Done**: DNS is already on Cloudflare (checked 26 Nov 2026)             |
| 4   | Production database (fresh, separate from development)                         | Developer         | 30 min                                                                   |
| 5   | Resend: verify the domain for sending                                          | Developer         | 1 hour + DNS wait                                                        |
| 6   | Cloudflare Turnstile: real keys                                                | Developer         | 15 min                                                                   |
| 7   | Netlify: project and settings; then switch the domain from the old website     | Developer         | 1–2 hours, plus 15 min for the switch                                    |
| 8   | Create the super admin; enter real content in the console                      | Developer + staff | Half a day                                                               |
| 9   | Go-live checks                                                                 | Developer + owner | 2 hours                                                                  |
| 10  | Legal review of the Privacy Policy and Terms                                   | Owner + adviser   | Varies                                                                   |

Nothing in the code needs to change for launch. Everything is configuration and content.

---

## 2. Accounts and subscriptions

**Rule:** create every account with the **business email** (not a personal one), turn on **two-factor authentication**, store the logins in a password manager, and give at least two trusted people access. The development accounts made with a personal email can be moved over later (see [docs/BACKEND-PLAN.md §9.1](BACKEND-PLAN.md)).

| Service                                           | What it's for                                                        | Free plan enough?                                                       | Paid plan (approx.)                                                                        | Needed for launch |
| ------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------- |
| **Business email**: Google Workspace or Zoho Mail | `info@…` inbox; account owner for everything else                    | Zoho Mail has a small free plan; Google Workspace has none              | Google Workspace Business Starter ≈ USD 7/user/month · Zoho Mail Lite ≈ USD 1–2/user/month | ✅ Yes            |
| **Domain** `greenwayvisacenter.lk`                | The website address                                                  | —                                                                       | Annual fee from the .lk registrar (you already have or will buy it)                        | ✅ Yes            |
| **GitHub**                                        | Stores the code; Netlify deploys from it                             | ✅ Free (private repositories included)                                 | —                                                                                          | ✅ Yes            |
| **Netlify**                                       | Hosting, daily job, logs                                             | ✅ Free plan **allows commercial sites**: 300 credits a month (see Step 6) | Personal ≈ USD 9/month (1,000 credits) if the site outgrows the free credits               | ✅ Free to start  |
| **Neon**                                          | PostgreSQL database (US East, next to Netlify's free servers)        | ✅ Works at launch (small site)                                         | Launch plan ≈ USD 19/month (more storage, longer restore window)                           | ✅ Free to start  |
| **Resend**                                        | Sends all emails (alerts, confirmations, newsletter confirmations)   | ✅ ~3,000 emails/month, 100/day, 1 domain                               | Pro ≈ USD 20/month; marketing broadcasts priced separately                                 | ✅ Free to start  |
| **Cloudflare**                                    | DNS, Turnstile bot check, optional Cloudflare Access for the console | ✅ Free                                                                 | —                                                                                          | ✅ Free           |
| **Uptime monitor**: UptimeRobot or Better Stack   | Alerts you if the site goes down                                     | ✅ Free                                                                 | —                                                                                          | Recommended       |
| **Sentry** (optional)                             | Emails you about errors on the site                                  | ✅ Free developer plan                                                  | —                                                                                          | Optional          |
| **Google Search Console**                         | Get the site into Google; see search performance                     | ✅ Free                                                                 | —                                                                                          | Recommended       |

**Expected monthly cost at launch:** **USD 0 for hosting**: every service above is on a free plan. You keep paying only for the business email you already have and the yearly domain fee. Upgrade Netlify, Neon or Resend only if the site outgrows a free plan.

> **Why not Vercel?** Vercel's free (Hobby) plan is for personal, non-commercial sites only, and its Pro plan is about USD 20/month. Netlify's free plan allows commercial sites. The code runs on both: `vercel.json` stays in the project, so moving to Vercel later only needs a new project there.

---

## Step 1: Business email [Owner]

> **Already done (checked 26 Nov 2026):** `greenwayvisacenter.lk` uses **Google Workspace**: its MX, SPF (`v=spf1 include:_spf.google.com ~all`), DKIM (`google._domainkey`) and `google-site-verification` records are in Cloudflare. Just make sure `info@greenwayvisacenter.lk` exists, and an address for each staff member who signs in. The steps below are for reference.

1. Choose Google Workspace or Zoho Mail and sign up with `greenwayvisacenter.lk`.
2. Add the DNS records they show you (MX, SPF, and DKIM if offered). If you move DNS to Cloudflare (Step 2), add them there.
3. Create at least:
   - `info@greenwayvisacenter.lk`: the public address and shared enquiry inbox
   - a personal address for the owner and each staff member who signs in to the console
4. Use the business email to create or take over the GitHub, Netlify, Neon, Resend and Cloudflare accounts.

---

## Step 2: Domain and DNS

**Recommended:** manage DNS in **Cloudflare** (free). It's where Turnstile lives, it's quick to edit, and it allows **Cloudflare Access** for the staff console later.

> **Already done (checked 26 Nov 2026):** the domain's nameservers are Cloudflare's (`bayan.ns.cloudflare.com`, `mia.ns.cloudflare.com`). The website records currently point to the **old website on Netlify**; they're switched to the new Netlify site on launch day ([Switching the domain from the old website](#switching-the-domain-from-the-old-website)). The steps below are for reference.

1. Cloudflare → **Add a site** → `greenwayvisacenter.lk` → Free plan.
2. Cloudflare lists your existing DNS records. Check that the email records from Step 1 are there.
3. At your `.lk` registrar, change the **nameservers** to the two Cloudflare gives you. This can take a few hours to two days.
4. Later steps add records here for Netlify (the domain switch) and Resend (Step 4).

> When adding the Netlify records in Cloudflare, set them to **DNS only (grey cloud)**, not proxied. Netlify issues the HTTPS certificate and serves the site itself; proxying through Cloudflare can block the certificate and cause redirect loops.

---

## Step 3: Production database

Development currently uses the Neon database in `.env.local`, which contains **test data** (sample enquiries, your test batches, your developer account). Production should start **clean**.

1. Neon → **New project** → name `greenway-production` → region **AWS US East 2 (Ohio)**.
   > **Why Ohio:** on Netlify's free plan the site's server code runs in Ohio (US East), and choosing another region is a paid feature. Putting the database in the same place keeps each database request fast; a database in Singapore would add about 0.2 seconds to every one of them. Visitors in Sri Lanka still get pages quickly, because Netlify serves cached pages from servers worldwide. (The demo and development databases are in Singapore; that's fine for them. If you ever move to a paid plan that can run in Singapore, move the database too.)
2. Copy the **pooled** connection string (the host contains `-pooler`). Keep it in your password manager. **Never commit it, and never paste it in chat.**
3. Create all the tables on it from your computer (PowerShell):
   ```powershell
   $env:DATABASE_URL="<production pooled connection string>"; npm run db:migrate; Remove-Item Env:DATABASE_URL
   ```
   Expect `migrations applied successfully!`.
4. Keep using the existing database for development. Never point your local `.env.local` at production.
5. **Backups:** Neon keeps a restore history. Once there's real data, upgrade to a paid plan if you want a longer restore window, and do one **restore drill**: restore to a new branch, check the data, then delete the branch.

**Changing the database later:** edit `lib/db/schema.ts` → `npm run db:generate` → review the SQL in `drizzle/` → `npm run db:migrate` against development → test → commit → run `db:migrate` against **production before** deploying the new code.

---

## Step 4: Email sending (Resend)

> **Now sent through Google Workspace instead.** The site sends from the `inquiry@` mailbox when `SMTP_USER` and `SMTP_PASS` are set. See [GO-LIVE.md, Step 3](GO-LIVE.md#step-3-email-sending). The Resend steps below are the alternative.

Create the Resend account with **`info@greenwayvisacenter.lk`** (not a personal address), so the business owns it. Then:

1. Resend → **Domains → Add domain** → use a subdomain: **`mail.greenwayvisacenter.lk`**. This keeps any sending problems away from your main inbox's reputation.
2. Add the DNS records Resend shows (in Cloudflare, **DNS only**). Cloudflare adds the domain itself, so where Resend shows `send.mail.greenwayvisacenter.lk`, type only `send.mail` as the name. **Add new records only: never edit or delete the Google email records.** Wait until Resend says **Verified**.
3. Add a DMARC record if your email provider didn't:
   `_dmarc.greenwayvisacenter.lk  TXT  "v=DMARC1; p=none; rua=mailto:info@greenwayvisacenter.lk"`
   (After a few weeks of correct sending, change `p=none` to `p=quarantine`.)
4. **API Keys → Create** with **Sending access** only, one per site: `greenway-production` (store it for Step 6 as `RESEND_API_KEY`) and, while the demo exists, `greenway-demo`.
5. The production sender will be `EMAIL_FROM="Greenway Visa Center <enquiries@mail.greenwayvisacenter.lk>"`.

> Until the domain is verified, Resend's test sender only delivers to the Resend account owner, so visitors would get no confirmation emails. **Don't launch before this step is done.**

> **Daily limit:** Resend's free plan sends 100 emails a day. Each enquiry uses 1–2 (staff alert +
> confirmation), so about 50 enquiries in one day reaches it. Upgrade before a big ad campaign. After deploying, check delivery with **System → Send me a test email**.

---

## Step 5: Bot protection (Cloudflare Turnstile)

1. Cloudflare → **Turnstile → Add widget** → name `Greenway website` → hostnames `greenwayvisacenter.lk` and `www.greenwayvisacenter.lk` (add your `….netlify.app` address too, for testing) → **Managed** mode.
2. Copy the **site key** and **secret key** for Step 6.

These protect the contact form, the eligibility check and the staff login. Development uses Cloudflare's public **test** keys, which always pass. **Production must use the real keys.**

---

## Step 6: Hosting (Netlify)

The project is ready for Netlify: `netlify.toml` sets the build, Netlify's Next.js adapter is added automatically, and the daily job is a Netlify scheduled function (`netlify/functions/daily-cleanup.mts`).

1. Push the code to a **private GitHub repository** owned by the business, and give the developer access.
2. **Netlify account:** sign up at netlify.com with the business email (free plan). If the old website's Netlify account belongs to the business, you can use that one; but its old site uses the same monthly credits until it's deleted.
3. Netlify → **Add new project → Import an existing project → GitHub** → choose the repository. Netlify reads `netlify.toml` (build command `npm run build`, publish directory `.next`); leave those as they are. **Don't deploy yet**: first open **Advanced** (or, after creating it, **Project configuration → Environment variables**) and add the variables below.
4. **Environment variables** (scope **All**, or at least Builds and Functions; deploy context **Production**). Generate the random secrets with:
   `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`

   | Variable                         | Production value                                                                     |
   | -------------------------------- | ------------------------------------------------------------------------------------ |
   | `DATABASE_URL`                   | Production pooled connection string (Step 3)                                         |
   | `BETTER_AUTH_SECRET`             | New random secret (not the development one)                                          |
   | `BETTER_AUTH_URL`                | `https://greenwayvisacenter.lk`                                                      |
   | `APP_URL`                        | `https://greenwayvisacenter.lk`                                                      |
   | `HASH_SECRET`                    | New random secret                                                                    |
   | `CRON_SECRET`                    | New random secret (the daily job sends it to `/api/cron/daily`)                       |
   | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Real site key (Step 5)                                                               |
   | `TURNSTILE_SECRET_KEY`           | Real secret key (Step 5)                                                             |
   | `RESEND_API_KEY`                 | Sending key (Step 4)                                                                 |
   | `EMAIL_FROM`                     | `Greenway Visa Center <enquiries@mail.greenwayvisacenter.lk>`                        |
   | `EMAIL_REPLY_TO`                 | `info@greenwayvisacenter.lk`                                                         |
   | `STAFF_NOTIFY_EMAILS`            | Optional fallback. Normally set recipients in Admin → Site settings → Notifications. |
   | `NEXT_PUBLIC_VIDEO_BASE_URL`     | Optional: where the destination videos are served from (item 8). Leave unset at first. |

   **Never set `DEMO_MODE`, `DEMO_PASSWORD` or `ALLOW_STAFF_SIGNUP`** here. Variables starting with `NEXT_PUBLIC_` are built into the pages, so after changing one, **redeploy** (Deploys → Trigger deploy).

5. **Deploy** (Deploys → **Trigger deploy**). It takes a few minutes. Then:
   - **Project configuration → Change project name** to something like `greenway-visa-center`, so the test address is `greenway-visa-center.netlify.app`.
   - Open that address and check the public pages. Staff sign-in **won't** work there (it only accepts `BETTER_AUTH_URL`, the real domain); test the console right after the switch.
   - The build log shows a notice that the `middleware` file convention is deprecated. That's expected: see the comment at the top of `middleware.ts`.
6. **Domain:** the old website keeps running until you switch. Follow [Switching the domain from the old website](#switching-the-domain-from-the-old-website) below.
7. **Daily job:** Netlify runs `netlify/functions/daily-cleanup.mts` every day at 18:35 UTC (**00:05 Sri Lanka time**), on the published production deploy. Check it under **Logs → Functions → daily-cleanup** (it has a **Run now** button). It runs the privacy clean-up and refreshes date-based content; the System page shows its last run.
8. **Keep within the free credits.** The free plan gives **300 credits a month**; if they run out, Netlify **pauses every site on the account** until the next month. Netlify emails you as usage grows; check it under **Team → Usage & billing**. What costs credits:

   | Use | Credits | Notes |
   | --- | --- | --- |
   | Each production deploy | 15 | The biggest controllable cost. Collect changes and deploy a few times a month, not after every small edit. Deploy previews are free |
   | Data sent to visitors | 20 per GB | Pages are small; the destination videos are the heaviest part (see below) |
   | Requests | 2 per 10,000 | A page view is roughly 20–40 requests |
   | Server work | 10 per GB-hour | Forms, the console, pages being rebuilt; small for this site |

   A rough estimate for about 5,000 page views a month is ~200 credits. If the site grows past that, **Personal (≈ USD 9/month, 1,000 credits)** is the next step.

   **Recommended: serve the destination videos from Cloudflare R2** (free storage up to 10 GB, and no charge for data sent), so the videos don't use Netlify's bandwidth credits:
   1. Cloudflare → **R2** → create a bucket `greenway-videos`. Cloudflare may ask for a card to turn R2 on; within the free allowance there's no charge.
   2. Upload every file from `public/videos/` (the `.mp4` and `.jpg` files) to the bucket.
   3. Bucket → **Settings → Public access → Custom domains** → connect `videos.greenwayvisacenter.lk` (Cloudflare adds the DNS record).
   4. Netlify: set `NEXT_PUBLIC_VIDEO_BASE_URL` = `https://videos.greenwayvisacenter.lk`, then redeploy. Open a destination page and check the video plays.

   When a video changes later, upload the new file to the bucket as well as `public/videos/` (scripts/encode-destination-videos.mjs).
9. **Deploy previews** (optional): Netlify builds every pull request as a free preview. To keep test data away from production, set `DATABASE_URL` for the **Deploy previews** context to a Neon **branch**, with the Turnstile test keys and no `RESEND_API_KEY`.

---

## Switching the domain from the old website

> **Current plan:** the old site's Netlify project (`delightful-genie-514546`) is being connected to GitHub instead, so no domain switch is needed. Follow [GO-LIVE.md](GO-LIVE.md). The steps below apply only if you ever move the site to a different Netlify project.

`greenwayvisacenter.lk` currently shows the **old website, also hosted on Netlify**. The domain itself isn't held by Netlify: it's registered with the .lk registry and its DNS is managed in **Cloudflare**, where two records send visitors to Netlify. Going live means moving the domain from the old Netlify site to the new one, and pointing the records at the new site.

A custom domain can belong to **only one Netlify site at a time**, so the switch is: remove it from the old site, add it to the new site, update the records. The site is unavailable for a few minutes in between, so do it at a quiet time.

**Don't delete the old Netlify site.** Only remove the domain from it. Keeping the old site until the new one is confirmed working gives you a way back (re-add the domain to it).

What's on the domain today (checked 26 Nov 2026):

| Record                                               | Points to                                  | On launch day        |
| ---------------------------------------------------- | ------------------------------------------ | -------------------- |
| `greenwayvisacenter.lk` and `www` (A / AAAA / CNAME) | Old website on Netlify, through Cloudflare | **Change** to the new Netlify site |
| MX (×5)                                              | Google Workspace email                     | **Don't touch**      |
| TXT `v=spf1 include:_spf.google.com ~all`            | Google email (SPF)                         | **Don't touch**      |
| TXT `google._domainkey`                              | Google email (DKIM)                        | **Don't touch**      |
| TXT `google-site-verification=…`                     | Google                                     | **Don't touch**      |
| TXT `_dmarc`                                         | Missing                                    | Add (Step 4, item 3) |

### Before the switch (the old site stays live)

1. **Finish Steps 3–6** on the `….netlify.app` address: production database, Resend verified, real Turnstile keys, environment variables with `BETTER_AUTH_URL` and `APP_URL` set to `https://greenwayvisacenter.lk`. Check the public pages there.
2. **Find out who owns the old site's Netlify account.** You need access to it to remove the domain. If a previous developer set it up under their own account, ask them now, not on launch day.
3. **Save what you need from the old site.** In the old site's Netlify project, download anything you want to keep: the site files (Deploys → download), and **form submissions** (Forms) if the old site used Netlify Forms. These are lost when the Netlify project is deleted.
4. **Redirect old page addresses.** If the old site's pages have different addresses from the new ones (for example `/about-us` where the new site has `/about`), add redirects so Google results and saved links don't end on "page not found". List the old pages (its `/sitemap.xml`, or search Google for `site:greenwayvisacenter.lk`) and add the redirects in `next.config.ts`, then deploy.
5. **Take a screenshot** of the website records in Cloudflare (DNS → Records: the `greenwayvisacenter.lk`/`@` and `www` rows) and of the old site's **Domain management** page in Netlify. That's your way back.
6. **Pick a quiet time** for the switch (it takes about 15 minutes), when both the developer and the owner are available.

### The switch (about 15 minutes)

7. **Old Netlify site → Domain management:** remove `greenwayvisacenter.lk` and `www.greenwayvisacenter.lk`. The old site still works at its `….netlify.app` address.
8. **New Netlify site → Domain management → Add a domain:** add `greenwayvisacenter.lk`, choose it as the **primary domain**, and add `www.greenwayvisacenter.lk` (Netlify redirects `www` to the primary domain). Netlify shows **"Awaiting External DNS"** and the records it needs.
9. **Cloudflare → greenwayvisacenter.lk → DNS → Records.** Change **only the website records**, to the values Netlify shows. Usually:
   - Main domain (Name `greenwayvisacenter.lk` or `@`): **A → `75.2.60.5`** (Netlify's load balancer). It may already be this, because the old site was on Netlify too. If it's a CNAME, delete it and add the A record.
   - `www`: **CNAME → `<new-project-name>.netlify.app`** (e.g. `greenway-visa-center.netlify.app`). If it points at the old site's `….netlify.app` name, change it.
   - **AAAA** records for the website: delete them.
   - For both records, set **Proxy status: DNS only (grey cloud)**. Netlify issues the HTTPS certificate (Let's Encrypt) itself; with the orange cloud on, the certificate can't be issued and visitors get errors or redirect loops.
   - Leave every MX and TXT record exactly as it is.
10. **Wait for Netlify:** **Domain management → HTTPS** shows the certificate as provisioned, usually within minutes (press **Verify DNS configuration** / **Provision certificate** if it's waiting). Some visitors may still see the old site for up to about 30 minutes while their cached DNS expires.
11. **Check straight away:** `https://greenwayvisacenter.lk` shows the new site with a padlock, `https://www.greenwayvisacenter.lk` redirects to it, and `/api/health` shows `{"ok":true}`. Then continue with Step 7 (first-time setup) and Step 8 (go-live checks), including sending an email to `info@` to confirm email still works.

### If something goes wrong

Remove the domain from the new site, add it back to the old site, and put the two Cloudflare records back as in your screenshot (step 5). The old site is back within minutes. Email is never affected, because its records weren't changed.

### After the switch

12. **Delete the old Netlify site** after a week or two, once the new site has run without problems. Until then it's your fallback (and it uses some of the account's credits if it's on the same account).
13. **Google Search Console:** if the old site was registered there, it carries over (same domain); submit the new `https://greenwayvisacenter.lk/sitemap.xml`. Check the **Pages** report in the following weeks for old addresses that now give "not found", and add redirects for any that matter (before-the-switch step 4).

---

## Step 7: First-time setup on the live site

1. **Create the super admin** from your computer, pointing at production:
   ```powershell
   $env:DATABASE_URL="<production pooled connection string>"; npx tsx --env-file=.env.local scripts/create-super-admin.ts create owner@greenwayvisacenter.lk "Owner Name"; Remove-Item Env:DATABASE_URL
   ```
   It prints a temporary password **once**. (The `$env:DATABASE_URL` set first takes priority over `.env.local`.)
2. Sign in at `https://greenwayvisacenter.lk/admin`, set your own password, and turn on **two-factor authentication**. **Save the backup codes.**
3. **Staff** → add each staff member with the right role (Admin, Consultant or Content editor). Give them their temporary password in person.
4. **Site settings:** check the contact details, opening hours and social links. Until this is saved, the site shows the defaults in `lib/settings/schema.ts` (public email `info@greenwayvisacenter.lk`). Make sure that inbox exists, or save the real address now. **Notifications** → add `info@…` and the office manager.
5. **IELTS batches:** add real batches with the correct start dates.
6. **Eligibility check:** press **Publish** once with the note "Original form" (so you can always roll back to it), then add the nursing questions and results from your consultants. Preview, then publish.
7. **Promotions:** "Start from the current popup", check it, and set the frequency (once a day is recommended).
8. **Website content:** "Copy the built-in FAQs here" and edit them; add **team** members and **testimonials** (with written permission).
9. **System:** every health check should be **OK** (green). Check the retention period with your legal adviser.

---

## Step 8: Go-live checks

Do these on the live domain, on a computer **and** a phone.

**Visitor side**

- [ ] Home, About, Services, Destinations, Blog and Contact pages load; no `[placeholder]` text remains anywhere.
- [ ] Contact form sends → reference shown → **staff alert email arrives** in the shared inbox → **confirmation email** arrives at the visitor's address (use a personal Gmail to test). Check that neither lands in Spam.
- [ ] Eligibility check → result shown → the enquiry appears in the console with its answers.
- [ ] Newsletter sign-up → confirmation email → "Yes, subscribe me" → shows as Subscribed in the console. Unsubscribe link works.
- [ ] The IELTS popup appears as configured; the top banner (if any) shows and can be closed.
- [ ] WhatsApp, Call and map buttons open the right number and place.
- [ ] `https://greenwayvisacenter.lk/robots.txt` and `/sitemap.xml` load; `/api/health` shows `{"ok":true}`.

**Staff side**

- [ ] Every staff member can sign in; Admins have two-factor turned on.
- [ ] Change an enquiry's status, add a note, export CSV (Admin).
- [ ] Register an IELTS student; the website's "seats left" goes down.
- [ ] Change a setting (e.g. opening hours); the website updates within seconds.
- [ ] **System** page: all checks OK, and "Daily clean-up job" shows a recent run (the morning after launch).

**Clean-up after testing:** delete your test enquiries (Inquiries → Delete), test subscribers (Newsletter → Remove) and any test batches.

---

## Step 9: After launch

| Task                                | How                                                                                                                                                               | When                             |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| **Uptime monitor**                  | UptimeRobot / Better Stack: check `https://greenwayvisacenter.lk/api/health` every 5 minutes, and alert the owner and developer by email/SMS                      | Launch day                       |
| **Google Search Console**           | Add the domain, verify via DNS (Cloudflare), submit `sitemap.xml`                                                                                                 | Launch day                       |
| **Google Business Profile**         | Set the website link to the new site                                                                                                                              | Launch day                       |
| **Cloudflare Access** (recommended) | Zero Trust → Access → protect `greenwayvisacenter.lk/admin*`; allow the staff email addresses; one-time email code. Strangers then can't even see the login page. | First week                       |
| **Sentry** (optional)               | Add `@sentry/nextjs` for error alerts                                                                                                                             | When convenient                  |
| **Backups drill**                   | Neon: restore to a branch, check, delete                                                                                                                          | First month, then every 6 months |
| **Weekly**                          | Glance at Activity log → Sign-ins & security; check the System page is green                                                                                      | Every week                       |
| **Move remaining accounts**         | Transfer any development accounts from personal to business email (BACKEND-PLAN §9.1)                                                                             | First month                      |

---

## Content and business tasks still open

These are content and business decisions, not code. Most are done in the console after launch.

| Item                                             | Where                                                                                                                                            | Notes                                                                                                   |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| **Terms: fees and refunds**                      | `app/(site)/terms/page.tsx` (shows `[Add details of your fee and refund terms.]`)                                                                | Needs your real terms; a developer edits the text                                                       |
| **Legal review** of the Privacy Policy and Terms | `/privacy`, `/terms`                                                                                                                             | Check against Sri Lanka's PDPA No. 9 of 2022; then update the dates in `lib/legal.ts`                   |
| **About page: founding year / director message** | `app/(site)/about/page.tsx` (shows `[Add your founding year, a milestone…]`)                                                                     | Send the text; a developer adds it                                                                      |
| **Team members and photos**                      | Console → Website content → Team                                                                                                                 | Section hidden until added                                                                              |
| **Testimonials**                                 | Console → Website content → Testimonials                                                                                                         | Real words, with written permission                                                                     |
| **Nursing questions and rules**                  | Console → Eligibility check                                                                                                                      | Criteria must come from your consultants (see ELIGIBILITY-BUILDER-GUIDE.md)                             |
| **Budget amounts** in the eligibility check      | Console → Eligibility check → Budget question                                                                                                    | Placeholders "Up to LKR 5 million / 5 million or more"                                                  |
| **IELTS batch dates**                            | Console → IELTS batches                                                                                                                          | "January weekend batch" currently starts 17 Nov 2026 (the form's default date); fix or delete it        |
| **Destination photos**                           | South Korea, Austria and all tourist countries (Dubai, Malaysia, India, Vietnam, China, Thailand, Turkey, Egypt, Philippines) show a placeholder | Send real or licensed photos (landscape, at least 1600 px wide); a developer adds them in `lib/site.ts` |
| **Social preview image**                         | `app/opengraph-image.tsx`                                                                                                                        | Check how links look when shared on WhatsApp/Facebook                                                   |
| **Retention period**                             | Console → System                                                                                                                                 | Default 3 years; confirm with your adviser                                                              |

---

## Future features (not built)

| Feature                              | Plan / notes                                                                                                                           |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Sinhala and Tamil versions           | [LANGUAGE-IMPLEMENTATION.md](LANGUAGE-IMPLEMENTATION.md)                                                                               |
| Online appointment booking           | Cal.com embed or custom; BACKEND-PLAN §10                                                                                              |
| Instant WhatsApp alerts to staff     | WhatsApp Business Cloud API (needs Meta business verification)                                                                         |
| Sending newsletters from the console | For now: export subscribers → Resend Broadcasts. `listUnsubscribeHeaders()` in `lib/newsletter.ts` is ready for one-click unsubscribe. |
| Visitor analytics                    | Cloudflare Web Analytics (free) or Plausible (update the Privacy Policy's cookies section)                                             |

---

## Environment variables reference

| Variable                         | Used for                                                                                                                                                                                | Required in production |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `DATABASE_URL`                   | Neon database (pooled)                                                                                                                                                                  | ✅                     |
| `BETTER_AUTH_SECRET`             | Signs staff sessions and encrypts two-factor secrets. **Never change it after launch**: it signs everyone out and breaks every staff member's two-factor (each would need a 2FA reset). | ✅                     |
| `BETTER_AUTH_URL`                | Site address for staff login                                                                                                                                                            | ✅                     |
| `APP_URL`                        | Links in emails                                                                                                                                                                         | ✅                     |
| `HASH_SECRET`                    | Hashes IP addresses for rate limiting                                                                                                                                                   | ✅                     |
| `CRON_SECRET`                    | Protects the daily job                                                                                                                                                                  | ✅                     |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Bot check (shown in the browser)                                                                                                                                                        | ✅ (real key)          |
| `TURNSTILE_SECRET_KEY`           | Bot check (server)                                                                                                                                                                      | ✅ (real key)          |
| `RESEND_API_KEY`                 | Sending email                                                                                                                                                                           | ✅                     |
| `EMAIL_FROM`                     | Sender address on the verified domain                                                                                                                                                   | ✅                     |
| `EMAIL_REPLY_TO`                 | Where replies go                                                                                                                                                                        | Recommended            |
| `STAFF_NOTIFY_EMAILS`            | Fallback alert recipients                                                                                                                                                               | Optional               |

The file `.env.example` lists them all, with comments. `.env.local` (development values) is git-ignored and must never be committed.

---

## Useful commands

| Command                                                                               | What it does                                                                             |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`                                                                         | Run the site locally at http://localhost:3000                                            |
| `npm run build`                                                                       | Production build (run before every deployment)                                           |
| `npm run typecheck`                                                                   | TypeScript check                                                                         |
| `npm test`                                                                            | Unit tests (eligibility rules, phone numbers, hours, IELTS wording, staff session times) |
| `npm run db:generate`                                                                 | Create a migration after changing `lib/db/schema.ts`                                     |
| `npm run db:migrate`                                                                  | Apply migrations to the database in `DATABASE_URL`                                       |
| `npm run db:studio`                                                                   | Browse the database in your browser                                                      |
| `npx tsx --env-file=.env.local scripts/create-super-admin.ts create <email> "<name>"` | Create a super admin                                                                     |
| `… reset-password <email>`                                                            | Locked out: new temporary password                                                       |
| `… reset-2fa <email>`                                                                 | Lost the authenticator phone: turn off two-factor (they set it up again)                 |

---

## Troubleshooting

| Problem                                                  | Check                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Image upload fails or says "too large"                   | Netlify accepts about 4.5 MB of file per request (6 MB including encoding), so the server allows 4 MB. The console shrinks bigger photos before uploading; if that still fails (an old browser, or an unusual file), resize or screenshot the photo first. Raising `bodySizeLimit` in `next.config.ts` doesn't help.                                                    |
| Every page shows a Netlify "site paused" or usage page   | The account used up its **300 monthly credits** (Step 6, item 8). Netlify → Team → Usage & billing. Either wait for the next monthly cycle or upgrade to Personal (≈ USD 9/month). Then cut usage: fewer deploys, videos on R2.                                                                                                                                         |
| No staff alert emails                                    | System page → Email and Enquiry alerts. Is the Resend domain verified? Are recipients set in Site settings → Notifications? Check Resend → Emails for errors.                                                                                                                                                                                                            |
| Visitors don't get confirmation emails                   | The Resend domain must be verified, and `EMAIL_FROM` must use it                                                                                                                                                                                                                                                                                                         |
| "The security check didn't complete" on forms            | Is the Turnstile widget's hostname list missing the domain? Are the real keys in Netlify (and was the site redeployed after setting them)?                                                                                                                                                                                                                                                                                 |
| Staff sign-in shows a security-check message with a code | The code says what's wrong: `MISSING_RESPONSE` = site key missing from the build (set it, then redeploy); Cloudflare error `110200` = domain not in the widget's hostname list; `110100`/`110110` = wrong site key; `VERIFICATION_FAILED` = wrong `TURNSTILE_SECRET_KEY`. Full table: [DEMO-DEPLOYMENT.md](DEMO-DEPLOYMENT.md#if-sign-in-shows-a-security-check-message) |
| Staff can't sign in: "Too many attempts"                 | Login rate limit; wait a minute                                                                                                                                                                                                                                                                                                                                          |
| Locked out completely                                    | `reset-password` / `reset-2fa` script against production (Useful commands)                                                                                                                                                                                                                                                                                               |
| A change made directly in the database doesn't show      | Console → System → **Clear website cache**                                                                                                                                                                                                                                                                                                                               |
| Forms say they're paused                                 | System → Maintenance mode is on; turn it off                                                                                                                                                                                                                                                                                                                             |
| Daily job not running                                    | Netlify → Logs → Functions → `daily-cleanup` (its log says why; **Run now** to test). Are `CRON_SECRET` and `APP_URL` set? System page shows the last run                                                                                                                                                                                                                 |
| Site down                                                | Uptime alert → Netlify deploy log and Logs → Functions → `/api/health` (database reachable?) → Neon status → Netlify credits (row above)                                                                                                                                                                                                                                 |
| Netlify build fails while packaging the middleware       | Make sure the file is `middleware.ts`, not `proxy.ts` (see the comment at its top): Netlify can't yet package Next.js 16's Node.js `proxy.ts` (opennextjs-netlify issue #3575).                                                                                                                                                                                       |
