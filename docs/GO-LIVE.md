# Going live on the existing Netlify project

This is the launch plan for **greenwayvisacenter.lk**. The old website was uploaded to Netlify by drag and drop (Netlify Drop) into the project **`delightful-genie-514546`**, which already owns the domain. Instead of creating a new Netlify project and moving the domain, we **connect that same project to GitHub**.

**What this gives you**

- **No DNS changes for the website.** The domain, its HTTPS certificate and the Cloudflare website records stay exactly as they are. Only the content behind them changes.
- **Automatic updates.** After launch, every push to `main` builds the site and puts it live by itself. Nobody uploads folders any more.
- **A safe switch.** Publishing is locked while the new version builds, so you can check it before releasing it.
- **One-click rollback.** The old drag-and-drop version stays in the Deploys list and can be put back live in seconds.

For background on each service and the full list of settings, see [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md). This page replaces its "Create the Netlify site" and "Switching the domain" parts.

---

## Progress

| #   | Task                                                                                | Status                                                  |
| --- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| 1   | Code moved to the company GitHub organization (`Greenway-Visa-Center/greenway_web`) | ✅ Done                                                 |
| 2   | Neon production database created                                                    | ✅ Done                                                 |
| 3   | Database tables created (migrations)                                                | ✅ Done (9 of 9)                                        |
| 4   | Secrets and `.env.prod.local`                                                       | [Step 2](#step-2-secrets-and-envprodlocal)              |
| 5   | Email sending (Google Workspace)                                                    | [Step 3](#step-3-email-sending)                         |
| 6   | Bot protection (Cloudflare Turnstile)                                               | [Step 4](#step-4-bot-protection-cloudflare-turnstile)   |
| 7   | Netlify: protect the old site, add settings, connect GitHub                         | [Steps 5–7](#step-5-check-who-owns-the-netlify-project) |
| 8   | Check, then publish                                                                 | [Steps 8–9](#step-8-check-the-new-version-privately)    |
| 9   | First-time setup and tests on the live site                                         | [Step 10](#step-10-first-time-setup-on-the-live-site)   |
| 10  | After launch                                                                        | [Step 11](#step-11-after-launch)                        |

---

## Before you start: who needs access to what

Two people or accounts matter here. Sort them out first, because waiting for a reply from someone else is the slowest part of this plan.

1. **The Netlify team that holds `delightful-genie-514546`.** You need to be able to change the project's settings. If the team belongs to the previous developer, see [Step 5](#step-5-check-who-owns-the-netlify-project).
2. **The Cloudflare account that holds the `greenwayvisacenter.lk` DNS zone.** You need to add a few DNS records for email (Step 3). If this account belongs to the previous developer, ask them to invite `info@greenwayvisacenter.lk`:
   **Cloudflare → Manage Account → Members → Invite**, role **Super Administrator** (or at least an administrator role that can edit DNS for this domain).

---

## Step 1: Create the database tables

Skip this if you already ran the migrations on the production database.

1. In the project folder, create a file named **`.env.prod.local`** (it's never committed; `.env*.local` is ignored by git). Put the production connection string in it:
   ```
   DATABASE_URL=<Neon production pooled connection string>
   ```
   Use the **pooled** string (the host contains `-pooler`). Never paste it in chat or commit it.
2. Run (PowerShell):
   ```powershell
   $env:ENV_FILE=".env.prod.local"; npm run db:migrate; Remove-Item Env:ENV_FILE
   ```
   The output should include `Using the database from .env.prod.local` (if it names `.env.local`, stop: that's the development database). A warning that `@neondatabase/serverless` "can only connect … through a websocket" is harmless. The command may finish without a success message; if no error is printed, the migrations were applied.

---

## Step 2: Secrets and `.env.prod.local`

Create three random secrets. Run this three times and keep each result in your password manager:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

They become `BETTER_AUTH_SECRET`, `HASH_SECRET` and `CRON_SECRET` (use a different one for each, and not the development or demo ones).

> **`BETTER_AUTH_SECRET` must never change after launch.** Changing it signs everyone out and breaks two-factor sign-in for all staff.

Add them to `.env.prod.local` too, so the account script in Step 10 can use them:

```
DATABASE_URL=<production pooled connection string>
BETTER_AUTH_SECRET=<secret 1>
HASH_SECRET=<secret 2>
CRON_SECRET=<secret 3>
BETTER_AUTH_URL=https://greenwayvisacenter.lk
APP_URL=https://greenwayvisacenter.lk
```

---

## Step 3: Email sending

The website sends an alert to staff for each new enquiry, a confirmation to the visitor, newsletter confirmations and security alerts. It can send them in two ways:

- **Google Workspace (chosen):** the website signs in to the `inquiry@greenwayvisacenter.lk` mailbox and sends from it. No extra account is needed.
- **Resend (alternative):** a separate email service. See [Alternative: Resend](#alternative-resend) below.

If both are set up, Google Workspace is used.

### Google Workspace

**Already done on the domain** (checked 15 December 2026): MX, SPF (`include:_spf.google.com`) and the DKIM record (`google._domainkey`) are in Cloudflare.

1. **2-Step Verification** for the sending mailbox. Signed in as that mailbox: **myaccount.google.com → Security → 2-Step Verification → Get started**.
   If it's missing or greyed out, the Workspace admin allows it first: **admin.google.com → Security → Authentication → 2-step verification → Allow users to turn on 2-Step Verification → Save**.
2. **App password.** Still signed in as that mailbox, open **myaccount.google.com/apppasswords**, name it `Website` and press **Create**. Copy the 16-letter code: it's shown only once. It becomes `SMTP_PASS`. Never put it in the code or a chat.
   - "The setting you're looking for is not available": 2-Step Verification isn't on yet, or the admin has blocked App passwords.
   - Changing the mailbox's normal password **cancels all its App passwords**. Make a new one and update `SMTP_PASS` in Netlify.
3. **DKIM switched on.** Signed in as the admin: **admin.google.com → Apps → Google Workspace → Gmail → Authenticate email**. The status must say **Authenticating email**; if it says **Not authenticating**, press **Start authentication**.
4. **DMARC.** In **Cloudflare → greenwayvisacenter.lk → DNS → Records → Add record**: Type `TXT`, Name `_dmarc`, Content `v=DMARC1; p=none; rua=mailto:inquiry@greenwayvisacenter.lk`. After a few weeks of correct sending, change `p=none` to `p=quarantine`.
5. **Netlify → Project configuration → Environment variables**, then redeploy (**Deploys → Trigger deploy → Deploy site**):

   | Name             | Value                                                    |
   | ---------------- | -------------------------------------------------------- |
   | `SMTP_USER`      | `inquiry@greenwayvisacenter.lk` (the full address)      |
   | `SMTP_PASS`      | The App password from item 2 (mark it **secret**)        |
   | `EMAIL_FROM`     | `Greenway Visa Center <inquiry@greenwayvisacenter.lk>`  |
   | `EMAIL_REPLY_TO` | Where visitors' replies go, e.g. `inquiry@…` or `info@…` |

   `SMTP_HOST` (`smtp.gmail.com`) and `SMTP_PORT` (`465`) are the defaults, so they don't need adding.
   `EMAIL_FROM` must be the same mailbox as `SMTP_USER`, or an alias added in that mailbox's Gmail **Settings → Accounts → Send mail as**. Otherwise Gmail replaces it.
6. **Test:** on the live site, **Console → System**. The Email check should say **Email (Google Workspace)** and **Sending as …**. Press **Send test email**, then send one real enquiry with a personal Gmail address. Check both arrive in the **inbox**, not Spam. Website emails also appear in the mailbox's **Sent** folder.

> **Daily limit:** Google Workspace sends up to about 2,000 emails a day per mailbox. Each enquiry uses 1–2. Don't use it for newsletters to the whole list: bulk sending can get the mailbox suspended. Export the list to a newsletter tool instead.

### Alternative: Resend

Only needed if you stop using Google Workspace for website email. Remove `SMTP_USER` and `SMTP_PASS` from Netlify so Resend is used.

#### Which address do emails come from?

**Visitors see the name "Greenway Visa Center", and when they press Reply, the reply goes to `info@greenwayvisacenter.lk`.** That's set by `EMAIL_REPLY_TO`, whatever the sending address is.

The **sending address** is the technical "From" address. There are two choices, and both work:

|                             | Option A (recommended): `enquiries@mail.greenwayvisacenter.lk`                                     | Option B: `info@greenwayvisacenter.lk`                                                                  |
| --------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| What visitors see           | Greenway Visa Center `<enquiries@mail.greenwayvisacenter.lk>`                                      | Greenway Visa Center `<info@greenwayvisacenter.lk>`                                                     |
| Where replies go            | `info@` (Reply-To)                                                                                 | `info@`                                                                                                 |
| Domain to verify in Resend  | `mail.greenwayvisacenter.lk`                                                                       | `greenwayvisacenter.lk`                                                                                 |
| Effect on your Google email | None: if automatic emails are ever marked as spam, only the `mail.` subdomain's reputation suffers | Shares the reputation of the domain your staff email from. Low risk at this site's volume, but not zero |
| Extra mailbox needed        | No. `enquiries@mail…` doesn't need to exist as an inbox                                            | No. `info@` already exists                                                                              |

**Why Option A is the Resend default:** your real email (Google Workspace) uses `greenwayvisacenter.lk`. Keeping the website's automatic emails on a separate subdomain means a problem with them can never push staff emails from `info@` into customers' Spam folders. It's the setup email providers recommend, and it costs nothing extra.

**Option B is fine if you prefer it.** Resend's records don't clash with Google's (Resend uses its own record names, `send` and `resend._domainkey`), so `info@` keeps working normally in Google Workspace.

#### Steps

1. Sign up at **resend.com** with `info@greenwayvisacenter.lk`.
2. **Domains → Add domain:**
   - Option A: `mail.greenwayvisacenter.lk`
   - Option B: `greenwayvisacenter.lk`

   Choose the region Resend suggests (e.g. North Virginia, `us-east-1`).

3. Resend shows about three DNS records (a DKIM TXT record, and an MX and an SPF TXT record for the `send` name). Add each one in **Cloudflare → greenwayvisacenter.lk → DNS → Records → Add record**:
   - Cloudflare adds the domain itself, so type only the part **before** `greenwayvisacenter.lk` in the Name box. For example, if Resend shows `send.mail.greenwayvisacenter.lk`, type `send.mail`.
   - Set **Proxy status: DNS only** if Cloudflare offers the choice.
   - **Add new records only.** Never edit or delete the existing Google records (MX, `v=spf1 include:_spf.google.com`, `google._domainkey`, `google-site-verification`).
4. In Resend, press **Verify** and wait until the domain shows **Verified** (usually minutes, sometimes up to a few hours).
5. **Add a DMARC record** (skip if you already added it for Google Workspace). In Cloudflare, add:
   - Type `TXT`, Name `_dmarc`, Content `v=DMARC1; p=none; rua=mailto:info@greenwayvisacenter.lk`

   After a few weeks of correct sending, change `p=none` to `p=quarantine`.

6. **API Keys → Create API key**: name `greenway-production`, permission **Sending access**. Copy it (it starts with `re_`); it's shown only once. It becomes `RESEND_API_KEY`.
7. The sender setting for Netlify (Step 6):
   - Option A: `EMAIL_FROM` = `Greenway Visa Center <enquiries@mail.greenwayvisacenter.lk>`
   - Option B: `EMAIL_FROM` = `Greenway Visa Center <info@greenwayvisacenter.lk>`

> **Don't launch before the domain is Verified.** Until then Resend only delivers to the Resend account owner, so visitors would get no confirmation emails.
>
> **Daily limit:** the free plan sends 100 emails a day, about 50 enquiries. Upgrade before a big advertising campaign.

---

## Step 4: Bot protection (Cloudflare Turnstile)

Turnstile is the "I'm not a robot" check on the contact form, the eligibility check and the staff sign-in.

### Which Cloudflare account?

A Turnstile widget **does not have to be in the account that holds the domain's DNS**. Any Cloudflare account can create a widget for any website address. So the question is only who should own it, and the answer is: **the business.**

- **If the account that holds the `greenwayvisacenter.lk` DNS already belongs to the business** (you sign in to it with a business email, or the business owner does): create the widget there. Everything stays in one place.
- **If that account belongs to the previous developer:** create a free Cloudflare account with `info@greenwayvisacenter.lk` (dash.cloudflare.com → Sign up) and create the widget there. Nothing needs to move and no DNS changes are needed. You still need the previous developer to invite `info@` as a member of their account so you can add the Resend records ([Before you start](#before-you-start-who-needs-access-to-what)).

> **Later (optional):** to have everything under the business, the domain's DNS zone can be moved into the business's own Cloudflare account. That involves changing the nameservers at the .lk registry, so plan it as a separate job, not on launch day.

### Steps

1. Cloudflare dashboard → **Turnstile** (left menu; it's under **Application security → Turnstile** in newer layouts) → **Add widget**.
2. Widget name: `Greenway website`.
3. Hostnames: `greenwayvisacenter.lk` and `www.greenwayvisacenter.lk`.
4. Widget mode: **Managed**. Pre-clearance: **No**.
5. Create, then copy the **Site key** and the **Secret key**. They become `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.

> The Netlify preview addresses (`….netlify.app`) aren't in this list on purpose. On a preview, the bot check shows an error and forms can't be sent. That's expected; forms are tested on the real domain in Step 10.

---

## Step 5: Check who owns the Netlify project

Open Netlify and find the team that holds `delightful-genie-514546` (the team name at the top of the left sidebar). Then **Team settings → Members**.

- **If `info@greenwayvisacenter.lk` (or the business owner) is an Owner:** continue.
- **If the team belongs to the previous developer:** ask them to do one of these, **before** you connect GitHub:
  - **Invite `info@greenwayvisacenter.lk` as an Owner** of the team (on the free plan a team may allow only one member; if so, use the next option), or
  - **Transfer the project** to a team owned by the business: **Project configuration → General → Danger zone → Transfer project**. You first create that team by signing up to Netlify with `info@greenwayvisacenter.lk`. The domain moves with the project.

Otherwise the company's live website stays in someone else's account, and their monthly credits or billing decide whether it stays online.

**Check the plan:** **Team settings → Billing** (or **Usage & billing**). Accounts created in or after September 2025 are on the **credit-based Free plan** (300 credits a month; see [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md), Step 6, item 8). Older accounts may be on the **legacy Starter plan**, which instead limits bandwidth (100 GB) and build minutes (300) a month. Both are enough for this site.

---

## Step 6: Protect the old site and add the settings

### 6a. Back up and lock (2 minutes)

1. Open the project → **Deploys**.
2. Click the current deploy ("Deployed with Netlify Drop"). Use **Download deploy** (in the deploy's **Options** menu) to save a copy of the old site to your computer.
3. Back on **Deploys**, press **Lock publishing** (also shown as **Stop auto publishing**). New builds still run, but the live site stays on the current version until you publish a new one yourself.

### 6b. Environment variables (10 minutes)

**Project configuration → Environment variables → Add a variable → Add a single variable.** Add each of these. If Netlify asks for scopes, choose **All scopes**; for deploy contexts, use **Same value for all deploy contexts**.

| Name                             | Value                                        |
| -------------------------------- | -------------------------------------------- |
| `DATABASE_URL`                   | Neon production **pooled** connection string |
| `BETTER_AUTH_SECRET`             | Secret 1 (Step 2)                            |
| `HASH_SECRET`                    | Secret 2                                     |
| `CRON_SECRET`                    | Secret 3                                     |
| `BETTER_AUTH_URL`                | `https://greenwayvisacenter.lk`              |
| `APP_URL`                        | `https://greenwayvisacenter.lk`              |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key (Step 4)                  |
| `TURNSTILE_SECRET_KEY`           | Turnstile secret key (Step 4)                |
| `SMTP_USER`, `SMTP_PASS`         | Google Workspace sending (Step 3)            |
| `EMAIL_FROM`                     | From Step 3                                  |
| `EMAIL_REPLY_TO`                 | `info@greenwayvisacenter.lk`                 |
| `STAFF_NOTIFY_EMAILS`            | `info@greenwayvisacenter.lk`                 |

**Never add** `DEMO_MODE`, `DEMO_PASSWORD` or `ALLOW_STAFF_SIGNUP`.

Check each value for spaces at the start or end before saving. `BETTER_AUTH_URL` and `APP_URL` must not end with `/`.

---

## Step 7: Connect GitHub (5 minutes)

1. **Project configuration → Developer settings** (tab at the top) **→ Continuous deployment → Repository → Link repository**.
2. Choose **GitHub**. A GitHub window asks which repositories Netlify may access. Choose the organization **Greenway-Visa-Center**, then **Only select repositories → `greenway_web`**, and approve.
   - If the organization doesn't appear, an organization owner has to approve the Netlify app: GitHub → the organization → **Settings → GitHub Apps** (or **Third-party access**).
3. Back in Netlify, choose the repository **`greenway_web`** and branch **`main`**.
4. **Leave the build settings empty or as shown.** The project's `netlify.toml` sets them: build command `npm run build`, publish directory `.next`, Node 22. If Netlify pre-fills something different from these, clear it so `netlify.toml` wins.
5. Confirm. The first build starts straight away (3–5 minutes). Because publishing is locked, the live site doesn't change.

**If the build fails:** open **Deploys → the failed deploy**, copy the log, and send it to the developer.

**Expected in the log:** a notice that the `middleware` file convention is deprecated. It's harmless; the comment at the top of `middleware.ts` explains why the project uses it.

---

## Step 8: Check the new version privately

In **Deploys**, open the new successful deploy and click its **preview link** (an address like `68f…--delightful-genie-514546.netlify.app`). Check:

- [ ] Home page, menus, a few destination pages (the video plays), Services, the blog, Our Group, Contact.
- [ ] `/api/health` on the preview address shows `{"ok":true}`. That means the site can reach the production database. If it shows an error, check `DATABASE_URL`.
- [ ] Phone view: open the same link on a phone.

**Not testable on the preview (expected):**

- The contact form and the eligibility check show a bot-check error, because Turnstile only accepts the real domain.
- Staff sign-in fails, because it only accepts `BETTER_AUTH_URL` (the real domain).

---

## Step 9: Publish (1 minute, at a quiet time)

1. **Deploys** → the new deploy → **Publish deploy**. Within seconds, `https://greenwayvisacenter.lk` shows the new site.
2. Open `https://greenwayvisacenter.lk` and `https://www.greenwayvisacenter.lk`. Both should show the new site with a padlock. Some visitors may see the old site for a few minutes because of browser caching.
3. Back on **Deploys**, press **Unlock publishing** (also shown as **Start auto publishing**). From now on, every push to `main` goes live automatically.

### If something is wrong

**Deploys** → the old "Netlify Drop" deploy → **Publish deploy**. The old site is back within seconds. Then **Lock publishing** again while the problem is fixed. Email is never affected, because no email records were changed.

---

## Step 10: First-time setup on the live site

### 10a. Your console account

On your computer, in the project folder (uses `.env.prod.local` from Step 2):

```powershell
npx tsx --env-file=.env.prod.local scripts/create-super-admin.ts create info@greenwayvisacenter.lk "Your Name"
```

It prints a temporary password. Then:

1. Go to `https://greenwayvisacenter.lk/admin` and sign in.
2. Set a new password, set up two-factor sign-in with an authenticator app, and **save the backup codes** somewhere safe.

### 10b. Console setup

- **Site settings:** phone numbers, WhatsApp (`077 6 450 100`), address, opening hours, social links.
- **Site settings → Notifications:** who receives the new-enquiry emails.
- **Staff:** invite the other staff members.
- **IELTS batches, FAQs, the eligibility check (publish it), the popup, the blog:** add or review content.

### 10c. Tests

- [ ] Send a test enquiry from the **contact form** on the live site. The staff alert arrives in `info@`, and the visitor confirmation arrives at the address you entered. Check they're in the **inbox, not Spam**.
- [ ] Run the **eligibility check** once.
- [ ] **System → Send me a test email**.
- [ ] Reply to the visitor confirmation: the reply should go to `info@greenwayvisacenter.lk`.
- [ ] Send a normal email to `info@` from a personal address, to confirm the business inbox still works.
- [ ] Delete the test enquiries in the console.

---

## Step 11: After launch

- **Daily job:** the next day, check **Logs → Functions → `daily-cleanup`** in Netlify (it runs at 00:05 Sri Lanka time). It also has a **Run now** button. The console's **System** page shows its last run.
- **Project name (optional):** **Project configuration → General → Change project name** to `greenway-visa-center`. This changes only the `….netlify.app` address; the real domain isn't affected.
- **Keep within the free plan:** collect changes and push a few times a month rather than after every small edit (each production deploy uses credits). Netlify emails you as usage grows. Pushes to other branches and pull requests don't go live.
- **Old page addresses:** in Google Search Console, check the **Pages** report over the following weeks for old addresses that now show "not found". Ask the developer to add redirects for any that matter. Submit `https://greenwayvisacenter.lk/sitemap.xml`.
- **Uptime monitor:** add `https://greenwayvisacenter.lk/api/health` to a free monitor (e.g. UptimeRobot) so you're told if the site goes down.
- **Google Business Profile:** check the website link points to `https://greenwayvisacenter.lk`.
- **Remove the demo** once the live site has run for a week or two: the Vercel project, the Neon `greenway-demo` project, the demo Resend key or account, the demo Turnstile widget, and `.env.demo.local` on your computer.
- **Delete the old drag-and-drop deploy?** Not needed. It stays in the Deploys list as history and costs nothing.

---

## How updates work from now on

1. The developer changes the code and pushes to `main` on GitHub.
2. Netlify builds it automatically (3–5 minutes) and, if the build succeeds, puts it live.
3. If a build fails, the live site stays on the previous version, and Netlify emails the team.
4. If a new version has a problem, **Deploys → a previous deploy → Publish deploy** rolls back in seconds.

**Database changes** must reach production **before** the code that needs them: run the migrations with `.env.prod.local` (Step 1, item 2), then push.
