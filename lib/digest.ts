import {
  buildDigestCacheKey,
  getCurrentDigestEdition,
  getEditionLabel,
  type DigestEditionKey,
} from "@/lib/digest-edition";
import { getCachedDigest, setCachedDigest } from "@/lib/cache";
import { clusterHeadlines } from "@/lib/cluster";
import { generateDialecticBrief } from "@/lib/llm";
import { getMockStoryClusters } from "@/lib/mock";
import { getPerplexityTopStoryClusters } from "@/lib/perplexity";
import { buildStoryCluster } from "@/lib/articles";
import { getRelatedCoverageForArticle } from "@/lib/perplexity";
import { getTopHeadlines } from "@/lib/news";
import type { DigestEnvelope, NormalizedArticle, StoryCluster } from "@/types";

type DailyDigestOptions = {
  date?: string;
  editionKey?: DigestEditionKey;
  forceRefresh?: boolean;
  cachedOnly?: boolean;
  limit?: number;
};

const demoContentAllowed =
  process.env.NODE_ENV !== "production" ||
  process.env.ALLOW_DEMO_CONTENT === "true";
const MIN_STORY_SOURCE_COUNT = 3;
const MIN_PUBLISHABLE_STORIES = 2;

function sourceSeedIndex(cluster: StoryCluster, order: Map<string, number>) {
  return Math.min(
    ...cluster.articles.map((article) => order.get(article.id) ?? Number.MAX_SAFE_INTEGER),
  );
}

function selectGoogleSeedClusters(articles: NormalizedArticle[], limit: number) {
  const feedOrder = new Map(articles.map((article, index) => [article.id, index]));
  const clusters = clusterHeadlines(articles, {
    maxStories: Math.max(limit * 3, 9),
    minSources: 1,
  }).sort(
    (left, right) =>
      sourceSeedIndex(left, feedOrder) - sourceSeedIndex(right, feedOrder),
  );

  return clusters.slice(0, limit);
}

function uniquePublisherCount(cluster: StoryCluster) {
  return new Set(
    cluster.articles.map((article) => article.publisher.trim().toLowerCase()),
  ).size;
}

function isPublishableCluster(cluster: StoryCluster) {
  return (
    cluster.articles.length >= MIN_STORY_SOURCE_COUNT &&
    uniquePublisherCount(cluster) >= MIN_STORY_SOURCE_COUNT
  );
}

function buildThinCoverageResult(note: string, provider: string) {
  return {
    clusters: [] as StoryCluster[],
    mode: "live" as const,
    provider,
    note,
  };
}

async function researchStoryCluster(cluster: StoryCluster) {
  const primarySource = cluster.articles[0];

  if (!primarySource || !process.env.PERPLEXITY_API_KEY) {
    return { cluster, note: null as string | null };
  }

  try {
    const relatedCoverage = await getRelatedCoverageForArticle({
      title: primarySource.canonicalTitle,
      summary: primarySource.summary ?? primarySource.canonicalTitle,
      url: primarySource.url,
    });

    return {
      cluster: buildStoryCluster({
        title: cluster.title,
        topic: relatedCoverage.topic || cluster.topic,
        sources: [...cluster.articles, ...relatedCoverage.sources],
      }),
      note: relatedCoverage.note ?? null,
    };
  } catch (error) {
    return {
      cluster,
      note:
        error instanceof Error
          ? `Perplexity research failed for "${cluster.title}": ${error.message}`
          : `Perplexity research failed for "${cluster.title}".`,
    };
  }
}

async function getStoryClusters(limit: number) {
  if (process.env.PERPLEXITY_API_KEY) {
    try {
      const perplexityResult = await getPerplexityTopStoryClusters(limit);
      const publishableClusters = perplexityResult.clusters.filter(isPublishableCluster);

      if (publishableClusters.length >= MIN_PUBLISHABLE_STORIES) {
        return {
          ...perplexityResult,
          clusters: publishableClusters.slice(0, limit),
          note:
            publishableClusters.length < limit
              ? "Only stories with at least three distinct publishers are published on the live site."
              : perplexityResult.note,
        };
      }
    } catch {
      // Fall through to the feed-based approach.
    }
  }

  const headlinesResult = await getTopHeadlines({
    preferredProvider: "google-news-rss",
  });

  if (headlinesResult.mode === "demo") {
    if (!demoContentAllowed) {
      return buildThinCoverageResult(
        "Live sourcing did not produce enough trustworthy coverage to publish a digest.",
        headlinesResult.provider,
      );
    }

    return {
      clusters: getMockStoryClusters().slice(0, limit),
      mode: "demo" as const,
      provider: headlinesResult.provider,
      note: headlinesResult.note,
    };
  }

  const seedClusters = selectGoogleSeedClusters(headlinesResult.articles, limit);

  if (seedClusters.length < limit) {
    if (!demoContentAllowed) {
      return buildThinCoverageResult(
        "The live feed did not return enough distinct stories to publish a digest with confidence.",
        headlinesResult.provider,
      );
    }

    return {
      clusters: getMockStoryClusters().slice(0, limit),
      mode: "demo" as const,
      provider: "demo",
      note:
        "Google News did not return enough distinct top stories, so the digest switched to demo content.",
    };
  }

  const researched = await Promise.all(
    seedClusters.map((cluster) => researchStoryCluster(cluster)),
  );
  const notes = researched.map((result) => result.note).filter(Boolean);
  const publishableClusters = researched
    .map((result) => result.cluster)
    .filter(isPublishableCluster);

  if (publishableClusters.length < MIN_PUBLISHABLE_STORIES && !demoContentAllowed) {
    return buildThinCoverageResult(
      "Not enough stories met the minimum publication bar of three distinct sources, so no live digest was published.",
      process.env.PERPLEXITY_API_KEY
        ? "google-news-rss + Perplexity research"
        : "google-news-rss",
    );
  }

  return {
    clusters:
      publishableClusters.length > 0
        ? publishableClusters.slice(0, limit)
        : researched.map((result) => result.cluster),
    mode: "live" as const,
    provider: process.env.PERPLEXITY_API_KEY
      ? "google-news-rss + Perplexity research"
      : "google-news-rss",
    note:
      [
        "Selected from Google News, then expanded into a side-by-side brief using follow-on reporting.",
        publishableClusters.length > 0 &&
        publishableClusters.length < researched.length
          ? "Stories without at least three distinct publishers were dropped from publication."
          : null,
        ...notes,
      ]
        .filter(Boolean)
        .join(" | ") || undefined,
  };
}

export async function getDailyDigest(
  options?: DailyDigestOptions,
): Promise<DigestEnvelope | null> {
  const currentEdition = getCurrentDigestEdition();
  const date = options?.date ?? currentEdition.date;
  const editionKey = options?.editionKey ?? currentEdition.editionKey;
  const editionLabel = getEditionLabel(editionKey);
  const cacheKey = buildDigestCacheKey(date, editionKey);
  const forceRefresh = options?.forceRefresh ?? false;
  const cachedOnly = options?.cachedOnly ?? false;
  const limit = options?.limit ?? 3;
  const cached = getCachedDigest(cacheKey);

  if (cached && !forceRefresh) {
    return {
      ...cached,
      mode: "cache",
    };
  }

  if (cachedOnly) {
    return null;
  }

  const sourcedClusters = await getStoryClusters(limit);
  const selectedClusters = sourcedClusters.clusters;

  if (selectedClusters.length === 0) {
    return null;
  }

  const storyResults = await Promise.all(
    selectedClusters.map((cluster) => generateDialecticBrief(cluster)),
  );
  const digest = {
    date,
    editionKey,
    editionLabel,
    cacheKey,
    stories: storyResults.map((result) => result.story),
  };
  const usedFallback = storyResults.some((result) => result.mode !== "live");
  const envelope: DigestEnvelope = {
    digest,
    mode:
      sourcedClusters.mode === "demo"
        ? "demo"
        : usedFallback
          ? "fallback"
          : "live",
    generatedAt: new Date().toISOString(),
    note:
      sourcedClusters.note ??
      storyResults
        .map((result) => result.note)
        .filter(Boolean)
        .join(" | "),
  };

  setCachedDigest(cacheKey, envelope);

  return envelope;
}

export async function getHeadlinePreviews(limit = 5) {
  const sourcedClusters = await getStoryClusters(limit);

  return {
    clusters: sourcedClusters.clusters.map((cluster) => ({
      id: cluster.id,
      title: cluster.title,
      topic: cluster.topic,
      sourceCount: cluster.articles.length,
      sources: cluster.articles.map((article) => ({
        title: article.canonicalTitle,
        url: article.url,
        publisher: article.publisher,
        publishedAt: article.publishedAt,
        summary: article.summary,
      })),
    })),
    mode: sourcedClusters.mode,
    provider: sourcedClusters.provider,
    note: sourcedClusters.note,
  };
}
