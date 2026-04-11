# Dialectic Daily Handoff

Last updated: 2026-04-11

## Current state

- Production site: `https://dialectic-daily.com`
- Latest production deploy from this session: `https://dialectic-digest-8u0qjomy4-trey-harndens-projects.vercel.app`
- Vercel project: `trey-harndens-projects/dialectic-digest`
- Local project path: `/Users/treyharnden/Projects/dialectic-digest`

## What was completed

- Added GA4 support behind `NEXT_PUBLIC_GA_MEASUREMENT_ID` in the shared layout.
- Added Vercel Web Analytics via `@vercel/analytics/next`.
- Added Vercel Speed Insights via `@vercel/speed-insights/next`.
- Updated privacy copy to mention optional Google and Vercel telemetry.
- Deployed the observability changes to production and confirmed the custom domain was aliased.
- Added public, crawlable support content aimed at the AdSense low-value-content issue:
  - `/archive` converted into a public library page with guides and a worked example
  - new `/standards`, `/faq`, `/contact`, `/guides/*`, and `/examples/*` routes
  - new static `/briefs/[slug]` routes with durable public reference briefs
  - stronger methodology and transparency content on the homepage and `/about`
  - `robots.txt` and `sitemap.xml`
- Reworked daily digest persistence so published editions are stored in the Next.js / Vercel data cache by date-plus-edition key instead of in-memory process state.
- Changed digest generation so failed attempts are retried on the next request instead of caching an empty result for the whole edition window.
- Relaxed the publication rules so the site publishes the best available real live slate each edition instead of withholding the whole digest on thinner news cycles.
- Added a protected force-regenerate path on `/api/cron/refresh-digest?force=1` for manual operator recovery.
- Added a scheduled digest canary route at `/api/cron/digest-canary` with optional Discord/OpenClaw notifications and Slack fallback.
- Verified the code with:
  - `npm run lint`
  - `npm run build`

## Current tracking setup

- AdSense is configured and live via `NEXT_PUBLIC_ADSENSE_CLIENT`.
- Vercel Analytics and Speed Insights code is live.
- GA4 code support is present, but GA4 is not active until `NEXT_PUBLIC_GA_MEASUREMENT_ID` is added to Vercel and the site is redeployed.

## Vercel environment variables currently present

- Production:
  - `CRON_SECRET`
  - `DEEPSEEK_API_KEY`
  - `DIGEST_CANARY_DISCORD_BOT_TOKEN`
  - `DIGEST_CANARY_DISCORD_CHANNEL_ID`
  - `NEXT_PUBLIC_ADSENSE_CLIENT`
  - `NEXT_PUBLIC_ENABLE_ADS`
  - `PERPLEXITY_API_KEY`
- Development:
  - `DEEPSEEK_API_KEY`
  - `NEXT_PUBLIC_ADSENSE_CLIENT`
  - `NEXT_PUBLIC_ENABLE_ADS`
  - `PERPLEXITY_API_KEY`

## Scheduled jobs

- `vercel.json` defines multiple cron invocations for `/api/cron/refresh-digest`.
- `vercel.json` also defines post-edition cron invocations for `/api/cron/digest-canary`.
- The route exists at `app/api/cron/refresh-digest/route.ts`.
- The route checks `CRON_SECRET` and only refreshes when the current digest edition window says a refresh is needed.
- The canary route exists at `app/api/cron/digest-canary/route.ts`.
- The canary now notifies the existing OpenClaw/Discord channel `axel-oc-main` through `DIGEST_CANARY_DISCORD_BOT_TOKEN` and `DIGEST_CANARY_DISCORD_CHANNEL_ID` in Vercel.
- Slack remains available as a fallback path through `DIGEST_CANARY_SLACK_WEBHOOK_URL`.

## Open follow-up items

- In the Vercel dashboard, confirm `Web Analytics` and `Speed Insights` are enabled so charts populate.
- Create a GA4 web stream for `www.dialectic-daily.com`.
- Add `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel when the GA4 measurement ID is available.
- Redeploy after adding the GA4 measurement ID.
- Deploy the new durable-digest / relaxed-publication changes to production.
- After deploy, verify that `/api/digest` returns a published edition across a cold start or new deployment.
- Request a fresh AdSense review after the updated public-content footprint is live.

## Suggested next command/checks when resuming

```bash
cd /Users/treyharnden/Projects/dialectic-digest
vercel env ls
npm run build
```

## Key files touched in this session

- `app/layout.tsx`
- `app/page.tsx`
- `app/archive/page.tsx`
- `app/briefs/[slug]/page.tsx`
- `app/privacy/page.tsx`
- `app/about/page.tsx`
- `app/faq/page.tsx`
- `app/contact/page.tsx`
- `app/standards/page.tsx`
- `app/guides/*`
- `app/examples/*`
- `app/robots.ts`
- `app/sitemap.ts`
- `components/HomePageClient.tsx`
- `components/ArchiveClient.tsx`
- `components/Header.tsx`
- `app/story/[id]/page.tsx`
- `lib/digest.ts`
- `lib/digest-edition.ts`
- `lib/site.ts`
- `lib/public-briefs.ts`
- `.env.example`
- `README.md`
- `package.json`
- `package-lock.json`
