"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useEffectEvent, useState } from "react";

import { AdSlot } from "@/components/AdSlot";
import { LoadingShell } from "@/components/LoadingShell";
import { StoryCard } from "@/components/StoryCard";
import { StoryPreviewGrid } from "@/components/StoryPreviewGrid";
import { getDigestCacheKey } from "@/lib/digest-edition";
import { getStoredDigest, saveStoredDigest } from "@/lib/local-cache";
import type { AnalyzeUrlResponse, DailyDigest, DigestEnvelope } from "@/types";

type HomePageClientProps = {
  currentCacheKey: string;
  initialDigest: DailyDigest | null;
  initialGeneratedAt: string | null;
  initialAttempted: boolean;
};

const topSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP;

export function HomePageClient({
  currentCacheKey,
  initialDigest,
  initialGeneratedAt,
  initialAttempted,
}: HomePageClientProps) {
  const [digest, setDigest] = useState<DailyDigest | null>(initialDigest);
  const [analysis, setAnalysis] = useState<AnalyzeUrlResponse | null>(null);
  const [articleUrl, setArticleUrl] = useState("");
  const [digestError, setDigestError] = useState<string | null>(null);
  const [analysisNote, setAnalysisNote] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isDigestLoading, setIsDigestLoading] = useState(
    !initialAttempted && !initialDigest,
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const hydrateFromLocal = useEffectEvent(() => {
    const stored = getStoredDigest(currentCacheKey);

    if (!stored) return;

    setDigest(stored.digest);
  });

  const ensureDigest = useEffectEvent(async () => {
    if (initialDigest) {
      setIsDigestLoading(false);
      return;
    }

    if (initialAttempted) {
      setIsDigestLoading(false);
    }

    const stored = getStoredDigest(currentCacheKey);
    if (stored) {
      setDigest(stored.digest);
      setIsDigestLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/digest", {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Today’s digest failed to load.");
      }

      const payload = (await response.json()) as DigestEnvelope & {
        digest: DailyDigest | null;
      };

      if (!payload.digest) {
        throw new Error("No digest is available yet for today.");
      }

      setDigest(payload.digest);
      saveStoredDigest({
        cacheKey: getDigestCacheKey(payload.digest),
        date: payload.digest.date,
        digest: payload.digest,
        generatedAt: payload.generatedAt,
      });
    } catch (error) {
      setDigestError(
        error instanceof Error
          ? error.message
          : "Unable to load today’s digest.",
      );
    } finally {
      setIsDigestLoading(false);
    }
  });

  useEffect(() => {
    if (initialDigest && initialGeneratedAt) {
      saveStoredDigest({
        cacheKey: getDigestCacheKey(initialDigest),
        date: initialDigest.date,
        digest: initialDigest,
        generatedAt: initialGeneratedAt,
      });
    } else {
      // Browser-local cache is only available after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      hydrateFromLocal();
    }

    void ensureDigest();
  }, [initialAttempted, initialDigest, initialGeneratedAt]);

  async function handleAnalyzeUrl(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisNote(null);

    try {
      const response = await fetch("/api/analyze-url", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          url: articleUrl.trim(),
        }),
      });

      const payload = (await response.json()) as AnalyzeUrlResponse & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "URL analysis failed.");
      }

      setAnalysis(payload);
      setAnalysisNote(
        payload.note ??
          "The pasted article was scraped, matched to related coverage, and then run through the side-by-side dialectic brief.",
      );
    } catch (error) {
      setAnalysisError(
        error instanceof Error
          ? error.message
          : "Something went wrong while analyzing the pasted URL.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <div className="space-y-10 md:space-y-14">
      <section className="rounded-[40px] border border-black/10 bg-[linear-gradient(145deg,rgba(255,251,247,0.96),rgba(248,239,228,0.72))] p-6 shadow-[0_30px_90px_rgba(19,33,44,0.08)] md:p-10">
        <div className="space-y-7">
          <div className="eyebrow">Daily front page</div>
          <div className="space-y-4">
            <h1 className="max-w-4xl font-serif text-5xl leading-[0.95] tracking-tight text-foreground md:text-7xl">
              Today&apos;s top stories, side by side.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-foreground/72">
              Dialectic Daily takes a small number of consequential stories and
              lays out the strongest case for the dominant read, the strongest
              counter-read, and a synthesis of what currently looks well
              supported.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="#analyze-url"
              className="rounded-full border border-black/10 bg-white/80 px-5 py-3 text-sm font-semibold text-foreground transition-transform hover:-translate-y-0.5"
            >
              Check your own news story
            </a>
          </div>

          {digestError ? (
            <div className="inline-flex rounded-full border border-rose-900/10 bg-rose-50 px-4 py-2 text-sm text-rose-900/80">
              {digestError}
            </div>
          ) : null}
        </div>
      </section>

      {digest ? (
        <AdSlot
          slot={topSlot}
          label="Top of homepage"
          className="min-h-[140px]"
        />
      ) : null}

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">From Google News</div>
            <h2 className="mt-3 font-serif text-4xl text-foreground">
              Today&apos;s top stories
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-foreground/62">
            The top three are selected from the Google News front page, then
            researched across follow-on coverage before the dialectic brief is
            written.
          </p>
        </div>

        {isDigestLoading ? (
          <LoadingShell />
        ) : digest ? (
          <StoryPreviewGrid digest={digest} />
        ) : (
          <div className="card-panel rounded-[32px] p-6 text-sm leading-7 text-foreground/72">
            Today&apos;s briefing is temporarily unavailable.
          </div>
        )}
      </section>

      <section
        id="analyze-url"
        className="space-y-6 rounded-[36px] border border-black/10 bg-white/60 p-6 md:p-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Bring your own article</div>
            <h2 className="mt-3 font-serif text-4xl text-foreground">
              Check your own news story
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-foreground/62">
            Paste one article, pull in related coverage, then run the same
            synthesis pipeline used for the daily front page.
          </p>
        </div>

        <form onSubmit={handleAnalyzeUrl} className="space-y-3">
          <label
            className="block text-sm font-semibold text-foreground/70"
            htmlFor="article-url"
          >
            Paste a news URL
          </label>
          <div className="flex flex-col gap-3 md:flex-row">
            <input
              id="article-url"
              type="url"
              required
              value={articleUrl}
              onChange={(event) => setArticleUrl(event.target.value)}
              placeholder="https://www.example.com/story"
              className="min-h-12 flex-1 rounded-[18px] border border-black/10 bg-white/88 px-4 text-sm text-foreground outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[color:rgba(179,90,53,0.18)]"
            />
            <button
              type="submit"
              className="rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isAnalyzing || articleUrl.trim().length < 12}
            >
              {isAnalyzing
                ? "Checking your story..."
                : "Check your own news story"}
            </button>
          </div>
        </form>

        {analysisNote ? (
          <div className="inline-flex rounded-full border border-emerald-900/10 bg-emerald-50 px-4 py-2 text-sm text-emerald-900/80">
            {analysisNote}
          </div>
        ) : null}
        {analysisError ? (
          <div className="inline-flex rounded-full border border-rose-900/10 bg-rose-50 px-4 py-2 text-sm text-rose-900/80">
            {analysisError}
          </div>
        ) : null}

        {analysis ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="eyebrow">Pasted article analysis</div>
                <h3 className="mt-3 font-serif text-3xl text-foreground">
                  Side-by-side breakdown
                </h3>
              </div>
              <a
                href={analysis.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-black/10 bg-white/80 px-5 py-3 text-sm font-semibold text-foreground transition-transform hover:-translate-y-0.5"
              >
                Open original URL
              </a>
            </div>
            <StoryCard
              story={analysis.story}
              entryKey={analysis.story.generatedAt}
              detail
            />
          </div>
        ) : isAnalyzing ? (
          <LoadingShell />
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border border-black/8 bg-white/70 p-5">
              <div className="eyebrow">1. Scrape</div>
              <p className="mt-3 text-sm leading-7 text-foreground/72">
                Pull the readable article text and normalize the source metadata.
              </p>
            </div>
            <div className="rounded-[24px] border border-black/8 bg-white/70 p-5">
              <div className="eyebrow">2. Research</div>
              <p className="mt-3 text-sm leading-7 text-foreground/72">
                Find related reporting so the brief is not trapped inside one outlet.
              </p>
            </div>
            <div className="rounded-[24px] border border-black/8 bg-white/70 p-5">
              <div className="eyebrow">3. Synthesize</div>
              <p className="mt-3 text-sm leading-7 text-foreground/72">
                Write the factual recap, strongest case, counterargument, and synthesis.
              </p>
            </div>
          </div>
        )}
          </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="card-panel rounded-[28px] p-6">
          <div className="eyebrow">Why this exists</div>
          <p className="mt-4 text-sm leading-7 text-foreground/72">
            Most daily news summaries compress. This one is trying to clarify
            where the real disagreement is.
          </p>
        </article>
        <article className="card-panel rounded-[28px] p-6">
          <div className="eyebrow">How it is made</div>
          <p className="mt-4 text-sm leading-7 text-foreground/72">
            The site uses clustered reporting, a structured argument loop, and
            explicit confidence labels instead of a single generic recap.
          </p>
        </article>
        <article className="card-panel rounded-[28px] p-6">
          <div className="eyebrow">What to inspect</div>
          <p className="mt-4 text-sm leading-7 text-foreground/72">
            Read the method, standards, FAQ, and worked example before treating
            the site as a black box.
          </p>
        </article>
      </section>

      <section className="grid gap-4 rounded-[36px] border border-black/10 bg-white/60 p-6 md:grid-cols-[minmax(0,1.1fr)_minmax(260px,0.9fr)] md:p-8">
        <div className="space-y-4">
          <div className="eyebrow">Transparency</div>
          <h2 className="font-serif text-4xl text-foreground">
            Readers should not have to guess who made the page or how.
          </h2>
          <p className="max-w-3xl text-sm leading-7 text-foreground/72">
            Dialectic Daily uses AI assistance, but the useful part of the site
            should be the structure, the sourcing discipline, and the explicit
            limits around weak evidence. A monetized page that adds no original
            value is not the goal.
          </p>
        </div>

        <div className="grid gap-3">
          <Link href="/about" className="card-panel rounded-[24px] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/45">
              Methodology
            </p>
            <p className="mt-3 text-sm leading-7 text-foreground/72">
              How briefs are built and what the format is supposed to help a
              reader do.
            </p>
          </Link>
          <Link href="/standards" className="card-panel rounded-[24px] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/45">
              Standards
            </p>
            <p className="mt-3 text-sm leading-7 text-foreground/72">
              Sourcing rules, AI disclosure, corrections, and ad separation.
            </p>
          </Link>
          <Link href="/archive" className="card-panel rounded-[24px] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/45">
              Library
            </p>
            <p className="mt-3 text-sm leading-7 text-foreground/72">
              Public guides, a worked example, and the on-device saved digest
              surface.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
