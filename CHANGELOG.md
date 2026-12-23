# Changelog

## 2026-12-23

Fixes from the Bing Webmaster Tools SEO report.

- Longer, descriptive titles and descriptions for sign-in, sign-up, privacy, terms, data requests and delete account.
- robots.txt no longer blocks `/money-manager` and `/fitness-tracker` (rules match by prefix, so `/money` and
  `/fitness` covered them).
- The sitemap gives the date each page really changed. It used to say "now" for every page on every request.
- IndexNow: changed pages are submitted after each production deploy (`npm run indexnow`).
- The legal pages link to each other in a footer.

## 2026-11-28

Full-repo check, and the store apps.

### Fixes
- The data export and the journal now read every row. Supabase returns at most 1,000 rows per request without
  an error, so long-time users got a cut-off export and journal (`lib/supabase/fetch-all.ts`).
- `viewport-fit=cover`, so the existing safe-area padding works: the bottom nav, sheets and top bars clear the
  iPhone notch and home indicator.
- The export download is no longer cancelled in Safari (the link was revoked too early), and its file name uses
  the local date instead of UTC.
- Dialogs are labelled by their title for screen readers.
- `npm audit fix`: no known vulnerabilities left.

### Google Play and App Store
- `apps/android`: Trusted Web Activity config for Bubblewrap. `apps/ios`: Capacitor Xcode project with the Dovie
  icon and launch screen (`npm run icons:ios`), location and motion permission text, associated domains and
  universal link handling.
- `/.well-known/assetlinks.json` and `/.well-known/apple-app-site-association`, filled from
  `ANDROID_PACKAGE_NAME`, `ANDROID_SHA256_CERT_FINGERPRINTS` and `IOS_APP_ID`.
- Inside the iOS app Google sign-in is hidden (Google blocks it in web views) and the export uses the share sheet.
  The install banner is hidden in both apps.
- Steps: [`docs/app-stores.md`](docs/app-stores.md).

### Store review pass
- Bill reminders no longer crash on Android: Chrome (and the Play app) refuses `new Notification()`, so they go
  through the service worker. Settings explains when a device has no notifications instead of a dead switch.
- Ask Dovie and the savings coach ask once before sending summaries to an AI service (App Store 5.1.2(i)); Settings
  can withdraw it.
- Public `/delete-account` page for Google Play's "Delete account URL".
- iOS privacy manifest (`PrivacyInfo.xcprivacy`) added to the Xcode project. TWA config validated and generated
  with Bubblewrap 1.28 (target API 36).
- "Install Dovie" hints hidden inside the store apps; store submission checklist in `docs/app-stores.md`.

## 2026-11-26

Work from the release-readiness report of 23 November.

### Monitoring and privacy
- Error reports go to Sentry once `NEXT_PUBLIC_SENTRY_DSN` is set, with personal data removed first
  (`lib/monitoring/scrub.ts`, `npm run test:scrub`). Cookieless Vercel Web Analytics loads on Vercel.
- "Not medical / not financial advice" notes on Period, Mental health, Diet, Fitness and the Savings coach,
  and a new section in the terms.
- The privacy notice covers error reports, analytics and email reminders. New draft page `/data-requests`.
- Journal wording no longer says "only you can read it".

### Ask Dovie
- If Gemini fails and a Claude key is set, Claude answers. Cut-off or unreadable Claude replies now give a
  friendly message. Covered offline by `npm run test:ai`.

### Email bill reminders (off until set up)
- Migration `20261126000000_bill_email_reminders.sql`, the `bill-reminders` Edge Function and a Settings
  switch shown when `NEXT_PUBLIC_EMAIL_REMINDERS=1`. Setup: `docs/bill-reminders.md`.

### Quality
- A Playwright journey and CI jobs for it and the database tests, which run once a test Supabase project is
  configured (`docs/testing.md`). CI also type-checks and runs all offline tests.
- Readable text shades for the pastel palette in light mode, checked by `npm run test:contrast`.
- The goals, settings, calendar, fitness and money screens are split into smaller files.
- `docs/deploy.md` is rewritten for the current app. New: real-phone checklist and a draft data-request and
  breach process.

## 2026-11-01

### Offline
- **Pages you've opened before open again with no connection.** The service worker (`public/sw.js`) now keeps static
  files and visited pages, and shows a friendly `/offline` page for a page that was never opened. It never touches
  `/api`, `/auth`, other sites (Supabase) or anything that isn't a plain GET, and caches no account data. Saved pages
  are cleared on sign-out. Caching only switches on for production builds (`/sw.js?cache=1`), so development never
  serves stale files. A slim "You're offline" bar appears when the connection drops. Not yet included: web push and
  background sync (see the roadmap).

### Today
- **"Dovie noticed"** is a card under the sticky notes that picks the one most useful thing from numbers the app has
  already worked out on the device: a pricier day today, a budget heading over, the strongest Mood × Money pattern,
  or good news. While Dovie is still learning, it shows how many check-in days are left. Logic lives in
  `features/today/daily-insight.ts`, covered by `npm run test:daily-insight`.

### Quick add
- A floating **+** button on the daily screens adds a plan or an expense in a few seconds, from wherever you are. It is
  hidden on Fitness, Journal and Settings.

### Fixes
- The install banner now sits above the bottom nav on the Planner and Fitness screens too.

## 2026-10-26

### Wellness
- **Mental health** is a fourth tab: a private daily check-in (feelings, stress from 1 to 5 and an optional short
  note) with a seven-day stress strip, a box-breathing circle, a folded 5-4-3-2-1 grounding exercise and a note on
  where to turn for support (Tele-MANAS 14416 in India). Migration `20261026200000_mind.sql` adds `mind_logs` (row-level
  security, cleared by "clear my data", included in the export, never kept in the device cache or used for insights);
  apply it before using the tab.
- Wellness uses the Today look: a dot-grid notebook page with four sticky notes (sleep, water, energy, movement) and
  three tabs so nothing crowds the page. **Today** holds the check-in and focus timer, with the starter templates
  folded away. **Diet** is a new diet diary: breakfast, lunch, dinner and snacks, with optional calories and a day
  switcher. **Period tracker** is new: tap a day to log flow and symptoms, see the day of your cycle, a
  six-week strip with the next period marked, and an estimate from your last few cycles. Migration
  `20261026100000_cycle_diet.sql` adds `period_logs` and `meals` (row-level security, cleared by "clear my data",
  included in the export); apply it before using Diet and Period tracker. Period data is never kept in the device cache.

### Journal
- **The Journal is an open book, with no passphrase.** Contents and search sit on the left page; the right page is
  a dot-grid notebook page for the day: a highlighted date, the day's prompt, a "how are you feeling?" mood row, a
  borderless writing area and a "grateful for" line. Turn to any earlier day with the arrows, or pick it from the
  contents. The page heading is smaller.
- **Plain, not end-to-end encrypted.** Pages are saved as text on the account (migration
  `20261026000000_journal_plain.sql` adds `body` and `gratitude` and makes `ciphertext` optional; apply it before
  using the new Journal). Pages from the old encrypted journal stay in place as "older private pages" that can be
  deleted or written over. The passphrase, recovery key and crypto code (`crypto.ts`, `session.ts`, `test:crypto`) are
  gone, and the landing, privacy, terms, settings and SEO copy no longer claims encryption.

### Planner
- The Planner heading is smaller and sits on one line with its tagline.
- The month calendar is gone. The Planner is a dot-grid notebook spread, one day at a time (previous/next day and
  Today in the header). The left page is **Plan your day**: a **Top 3** of three numbered lines you write straight
  onto (they are the day's starred priorities, so the three-a-day limit still holds), then the rest of the to-do
  list on ruled lines. The right page is a new **Timetable**, one ruled row per hour from 6 am to 11 pm; write on a
  line to add an entry. Entries use the existing `time_blocks` table, so they also appear on the Calendar page.

## 2026-10-19

### Today
- Today is a dot-grid notebook page: four sticky-note stats, a daily one-line message and a quick notes pad
  saved on the device. Habit check-off moved to Goals and the top three to the Planner day panel. (`bd403b9`)

### Money
- **Notebook page.** Money uses the same dot-grid paper as Today, with sticky-note stats, compact add buttons in
  the header and tighter cards in two stacked columns. Paper, Slip and Sticky now live in
  `components/notebook.tsx`. (`777a541`)
- **Income tracking.** A new `incomes` table (migration `20261019000000_incomes.sql`, covered by row-level security
  and `clear_my_data`). The page now leads with Earned, Spent, Left and Saved. A single monthly list shows money in and
  out, with In/Out filters. "Where it went" combines categories and budgets. The forecast shows how much of your
  income you're on pace to keep, and the savings coach uses the income you log and starts collapsed. (`3ae7967`)
- **Mood × Money.** A card that compares evening check-ins (mood, energy, sleep) with daily spending. It shows the
  strongest pattern, roughly what it costs a month, a gentle tip, spend per day by mood, and a same-day heads-up on
  low days. It's worked out on the device, and `npm run test:mood-money` covers it. (`614eca6`)

### Fitness
- Fitness uses the notebook page too. Week stats are sticky notes, and today's rings sit beside Start in one slip.
  The cards are denser and stack in two columns, and the step-counter explainer folds away. (`e694676`)

### Search (SEO)
- robots.txt also disallows `/fitness` and `/planner` and drops the non-standard Host line. Sitemap entries now
  carry a `lastModified` date. (`ab8f66a`)
- Five public keyword pages: `/habit-tracker`, `/expense-tracker`, `/daily-planner`, `/mood-tracker`,
  `/private-journal`. Each has its own title, description, canonical, 500–700 words of copy, how-to steps, an FAQ,
  and WebPage, SoftwareApplication, BreadcrumbList and FAQPage structured data. The pages are public in the proxy,
  listed in the sitemap and linked from the landing page. (`67b6694`)
- Search Console: the sitemap is submitted and processed. Resubmit it after deploys to pick up new pages.
