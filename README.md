# Dialectic Daily

Dialectic Daily is a Vercel-ready Next.js MVP for reading current events through an evidence-disciplined dialectic lens.

It currently ships with two entry points:

- a top-3 daily digest selected from Google News, expanded with Perplexity related coverage, and analyzed with DeepSeek
- a pasted-URL flow that scrapes an article, looks for related coverage, and runs the same side-by-side brief

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- Route Handlers under `app/api`
- Browser-local archive via `localStorage`
- Google News RSS for top-story selection
- Perplexity for related-coverage lookup and research expansion
- DeepSeek for structured dialectic generation

## Core routes

- `/` homepage with today’s current digest edition and pasted-URL analysis
- `/archive` public library for guides, worked examples, and on-device saved digests
- `/briefs/[slug]` static public reference briefs with durable story pages
- `/story/[id]` story detail view, reconstructed from server cache or browser-local archive
- `/about` methodology page
- `/standards` editorial standards / AI disclosure page
- `/faq` reader FAQ
- `/contact` corrections / reviewer contact page
- `/guides/*` evergreen guide pages
- `/examples/*` worked example pages
- `/privacy` privacy / policy-light page
- `/robots.txt` and `/sitemap.xml` for crawl discovery

## API routes

- `GET /api/headlines`
  - returns the current top-story slate used by the homepage preview
- `GET /api/digest`
  - generates or returns the current top-3 digest edition
- `POST /api/generate`
  - generates a dialectic brief from a supplied source set
- `POST /api/analyze-url`
  - scrapes a pasted URL, looks up related coverage, and returns a dialectic brief
- `GET /api/cron/refresh-digest`
  - protected cron endpoint that prewarms the 4am / noon / 4pm Central editions
- `GET /api/cron/digest-canary`
  - protected post-edition canary that checks publication health and can notify Discord/OpenClaw

## Environment variables

Copy `.env.example` to `.env.local` and fill in the live keys you want:

```bash
cp .env.example .env.local
```

Recommended live setup:

- `PERPLEXITY_API_KEY`
- `DEEPSEEK_API_KEY`

Optional:

- `PERPLEXITY_MODEL`
  - defaults to `sonar-pro`
- `DEEPSEEK_BASE_URL`
  - defaults to `https://api.deepseek.com`
- `DEEPSEEK_MODEL`
  - defaults to `deepseek-chat`
- `NEWS_API_KEY`
  - optional fallback if Perplexity is unavailable
- `CRON_SECRET`
  - required in production for `/api/cron/refresh-digest`
- `DIGEST_CANARY_DISCORD_BOT_TOKEN`
  - optional Discord bot token already used by your OpenClaw channel setup
- `DIGEST_CANARY_DISCORD_CHANNEL_ID`
  - optional Discord channel ID for the canary target such as `axel-oc-main`
- `DIGEST_CANARY_SLACK_WEBHOOK_URL`
  - optional legacy Slack fallback if Discord/OpenClaw alerting is not configured
- `LLM_API_KEY`
- `LLM_BASE_URL`
- `LLM_MODEL`
  - legacy compatibility path from the earlier MVP
- `NEXT_PUBLIC_ADSENSE_CLIENT`
  - defaults to `ca-pub-4863807509558157`
- `NEXT_PUBLIC_ENABLE_ADS`
  - defaults to on in production unless explicitly set to `false`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`
  - optional GA4 measurement ID such as `G-XXXXXXXXXX`
- `NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP`
- `NEXT_PUBLIC_ADSENSE_SLOT_HOME_MID`
- `NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR`
- `NEXT_PUBLIC_ADSENSE_SLOT_FOOTER`

If the live sourcing or LLM layers are unavailable, the app can still fall back to clearly labeled demo or structured fallback content in development. Production is stricter and avoids publishing thin placeholder digests.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Daily digest flow

1. Homepage requests the current digest through `GET /api/digest`.
2. Each edition is keyed by Chicago date plus edition label, such as `2026-04-11:morning`.
3. In production, the server prefers Perplexity top-story clusters when that key is available, otherwise it falls back to Google News RSS plus related-coverage research.
4. Story selection still favors multi-publisher corroboration, but the site now publishes the best real live slate available instead of withholding the whole edition on thinner news cycles.
5. Each selected story is sent to DeepSeek for one structured dialectic brief.
6. Successful editions are persisted in the Next.js / Vercel data cache under the edition key, so deploys and cold starts do not wipe the current digest.
7. Failed publication attempts are not cached, which lets the next request retry automatically instead of pinning a `null` result all day.
8. The client also saves the finished digest into browser-local storage keyed by digest edition for personal archive/history use.

## Digest editions and refresh schedule

The homepage now serves three Chicago-time digest editions per day:

- `4:00 AM CT` → morning edition
- `12:00 PM CT` → midday edition
- `4:00 PM CT` → evening edition

The app computes an edition-aware cache key such as `2026-03-28:midday`, so each time block can serve a different digest on the same calendar date.

`vercel.json` configures UTC cron schedules that cover both CST and CDT windows. The cron route itself only refreshes when the current Chicago hour is exactly `4`, `12`, or `16`, so the duplicate UTC schedules are intentional and safe.

## Pasted URL flow

1. User pastes a URL into the homepage.
2. `POST /api/analyze-url` fetches the page and extracts readable article text with Readability.
3. The server asks Perplexity for related coverage on the same event when available.
4. The scraped article plus related sources are sent to DeepSeek for the final both-sides brief.

## AdSense setup

The root layout now includes the AdSense client script for `ca-pub-4863807509558157` in production.

The UI also includes reusable placement hooks for:

- homepage top placement
- in-content placement between digest stories
- desktop sidebar placement
- footer placement on every page through the shared layout

Live display units still need slot IDs. In local development, the app stays in placeholder mode instead of sending real ad requests.

Production still avoids synthetic demo news on the public site. The difference now is that it will publish thinner-but-real live editions when necessary, and only return unavailable when live providers cannot produce a real edition at all.

## Google Analytics setup

The root layout also supports GA4 through Next.js's Google Analytics integration.

1. Create or choose a GA4 web stream for `www.dialectic-daily.com`.
2. Add `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel Project Settings.
3. Redeploy.

If the measurement ID is unset, the analytics tag is not rendered.

## Vercel Analytics and Speed Insights

The root layout also includes Vercel's first-party observability components:

- `@vercel/analytics/next` for Web Analytics
- `@vercel/speed-insights/next` for Speed Insights

To see data in Vercel:

1. Deploy the project on Vercel.
2. Open the project dashboard.
3. Enable Web Analytics for visitor and page metrics.
4. Enable Speed Insights for Core Web Vitals and performance telemetry.

These integrations do not require additional application environment variables.

## Scheduled refreshes

The project includes a protected cron route at `/api/cron/refresh-digest` and a `vercel.json` schedule that hits it multiple times per day.

- The route requires `CRON_SECRET` in production.
- The cron route decides whether the current time window should actually refresh the digest before forcing a rebuild.
- The current Vercel production project has `CRON_SECRET` configured.

For manual operator recovery, you can force-regenerate an edition:

```bash
curl -X POST \
  -H "authorization: Bearer $CRON_SECRET" \
  "https://dialectic-daily.com/api/cron/refresh-digest?force=1"
```

You can also target a specific edition:

```bash
curl -X POST \
  -H "authorization: Bearer $CRON_SECRET" \
  "https://dialectic-daily.com/api/cron/refresh-digest?force=1&date=2026-04-11&editionKey=midday"
```

The project also includes a protected canary route at `/api/cron/digest-canary` and matching `vercel.json` schedules that run about 20 minutes after each digest window.

- The canary checks whether the expected edition exists.
- If the edition is missing, it safely retries generation because digest generation is idempotent.
- If the edition is still unavailable, or if the sourcing stack degrades, the canary can post to Discord/OpenClaw when `DIGEST_CANARY_DISCORD_BOT_TOKEN` and `DIGEST_CANARY_DISCORD_CHANNEL_ID` are configured.
- Slack remains as an optional fallback when `DIGEST_CANARY_SLACK_WEBHOOK_URL` is configured instead.

See [HANDOFF.md](./HANDOFF.md) for the latest project status and open follow-up items.

## Vercel deployment

1. Push the repo to GitHub.
2. Import it into Vercel as a Next.js project.
3. Add the environment variables in Project Settings.
4. Add `CRON_SECRET` in Vercel Project Settings.
5. Deploy.

If you want the scheduled digest refreshes to run, the project also needs the cron config in `vercel.json` to be deployed on a plan that supports the configured cron count.

Useful docs:

- Next.js Route Handlers: https://nextjs.org/docs/app/getting-started/route-handlers
- Vercel environment variables: https://vercel.com/docs/environment-variables
- Vercel cron jobs: https://vercel.com/docs/cron-jobs
- AdSense code placement: https://support.google.com/adsense/answer/9274516
- Perplexity docs: https://docs.perplexity.ai
- DeepSeek docs: https://api-docs.deepseek.com

## Notes

- The `/archive` page is now a public library plus an on-device saved-digest surface.
- The saved-digest archive is still local to the browser. It is not cross-device persistence.
- The story detail page depends on either current server cache or local archive state.
- Internal methodology, standards, FAQ, and contact pages exist so the public site has durable, crawlable explanatory content.
- The archive now stores multiple editions on the same day if the digest refreshes at 4am, noon, and 4pm CT.
- This MVP biases toward grounded analysis, speed, and cost control over backend complexity.

## License

MIT
