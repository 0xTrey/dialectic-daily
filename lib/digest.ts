import { unstable_cache } from "next/cache";

import {
  buildDigestCacheKey,
  getCurrentDigestEdition,
  getEditionLabel,
  type DigestEditionKey,
} from "@/lib/digest-edition";
import { getDigestCacheTag } from "@/lib/cache";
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
  limit?: number;
};

const demoContentAllowed =
  process.env.NODE_ENV !== "production" ||
  process.env.ALLOW_DEMO_CONTENT === "true";
const MIN_PREFERRED_SOURCE_COUNT = 2;

class DigestUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DigestUnavailableError";
  }
}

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

function hasPreferredCoverage(cluster: StoryCluster) {
  return (
    cluster.articles.length >= MIN_PREFERRED_SOURCE_COUNT &&
    uniquePublisherCount(cluster) >= MIN_PREFERRED_SOURCE_COUNT
  );
}

function coverageScore(cluster: StoryCluster) {
  return uniquePublisherCount(cluster) * 10 + cluster.articles.length;
}

function selectClustersForPublication(clusters: StoryCluster[], limit: number) {
  return clusters
    .map((cluster, index) => ({ cluster, index }))
    .sort((left, right) => {
      const preferredDelta =
        Number(hasPreferredCoverage(right.cluster)) -
        Number(hasPreferredCoverage(left.cluster));

      if (preferredDelta !== 0) {
        return preferredDelta;
      }

      const scoreDelta =
        coverageScore(right.cluster) - coverageScore(left.cluster);

      if (scoreDelta !== 0) {
        return scoreDelta;
      }

      return left.index - right.index;
    })
    .slice(0, limit)
    .map(({ cluster }) => cluster);
}

function joinNotes(...notes: Array<string | null | undefined | false>) {
  const merged = notes.filter(Boolean).join(" | ");
  return merged || undefined;
}

function buildCoverageSelectionNote(
  clusters: StoryCluster[],
  requestedLimit: number,
) {
  if (clusters.length === 0) {
    return null;
  }

  const thinCoverageCount = clusters.filter(
    (cluster) => !hasPreferredCoverage(cluster),
  ).length;
  const notes: string[] = [];

  if (clusters.length < requestedLimit) {
    notes.push(
      `Only ${clusters.length} distinct live stor${clusters.length === 1 ? "y was" : "ies were"} available for this edition.`,
    );
  }

  if (thinCoverageCount > 0) {
    notes.push(
      thinCoverageCount === clusters.length
        ? "Coverage was thinner than ideal, so the edition publishes the best available real reporting instead of going dark."
        : `${thinCoverageCount} stor${thinCoverageCount === 1 ? "y had" : "ies had"} lighter corroboration than ideal and will be published with lower confidence.`,
    );
  }

  return notes.join(" | ") || null;
}

function buildUnavailableCoverageResult(note: string, provider: string) {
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
    void error;
    return {
      cluster,
      note:
        `Follow-on research was unavailable for "${cluster.title}", so the digest relied on the seed reporting only.`,
    };
  }
}

async function getStoryClusters(limit: number) {
  if (process.env.PERPLEXITY_API_KEY) {
    try {
      const perplexityResult = await getPerplexityTopStoryClusters(limit);
      const selectedClusters = selectClustersForPublication(
        perplexityResult.clusters,
        limit,
      );

      if (selectedClusters.length > 0) {
        return {
          ...perplexityResult,
          clusters: selectedClusters,
          note: joinNotes(
            perplexityResult.note,
            buildCoverageSelectionNote(selectedClusters, limit),
          ),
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
      return buildUnavailableCoverageResult(
        "Live headline providers did not return enough real coverage to build this edition yet.",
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

  if (seedClusters.length === 0) {
    if (!demoContentAllowed) {
      return buildUnavailableCoverageResult(
        "The live feed did not return any distinct stories for this edition.",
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
  const selectedClusters = selectClustersForPublication(
    researched.map((result) => result.cluster),
    limit,
  );

  return {
    clusters: selectedClusters,
    mode: "live" as const,
    provider: process.env.PERPLEXITY_API_KEY
      ? "google-news-rss + Perplexity research"
      : "google-news-rss",
    note: joinNotes(
      [
        "Selected from Google News, then expanded into a side-by-side brief using follow-on reporting.",
        buildCoverageSelectionNote(selectedClusters, limit),
        ...notes,
      ].join(" | "),
    ),
  };
}

async function buildDailyDigestEnvelope(input: {
  date: string;
  editionKey: DigestEditionKey;
  limit: number;
}): Promise<DigestEnvelope | null> {
  const { date, editionKey, limit } = input;
  const editionLabel = getEditionLabel(editionKey);
  const cacheKey = buildDigestCacheKey(date, editionKey);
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
  return envelope;
}

async function readPersistedDigest(
  date: string,
  editionKey: DigestEditionKey,
  limit: number,
) {
  const cacheKey = buildDigestCacheKey(date, editionKey);

  return unstable_cache(
    async () => {
      const envelope = await buildDailyDigestEnvelope({
        date,
        editionKey,
        limit,
      });

      if (!envelope) {
        throw new DigestUnavailableError(
          `No digest could be published for ${cacheKey}.`,
        );
      }

      return envelope;
    },
    ["daily-digest", cacheKey, `limit:${limit}`],
    {
      tags: [getDigestCacheTag(cacheKey)],
      revalidate: false,
    },
  )();
}

export async function getDailyDigest(
  options?: DailyDigestOptions,
): Promise<DigestEnvelope | null> {
  const currentEdition = getCurrentDigestEdition();
  const date = options?.date ?? currentEdition.date;
  const editionKey = options?.editionKey ?? currentEdition.editionKey;
  const limit = options?.limit ?? 3;

  try {
    return await readPersistedDigest(date, editionKey, limit);
  } catch (error) {
    if (error instanceof DigestUnavailableError) {
      return null;
    }

    throw error;
  }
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
