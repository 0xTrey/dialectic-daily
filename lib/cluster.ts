import type { NormalizedArticle, StoryCluster } from "@/types";

const STOPWORDS = new Set([
  "after",
  "amid",
  "and",
  "as",
  "at",
  "for",
  "from",
  "into",
  "new",
  "over",
  "the",
  "this",
  "with",
]);

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function titleTokens(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
}

function intersectionSize(a: string[], b: string[]) {
  const bSet = new Set(b);
  return a.filter((token) => bSet.has(token)).length;
}

function similarity(a: NormalizedArticle, b: NormalizedArticle) {
  const overlap = intersectionSize(a.keywords, b.keywords);
  const titleOverlap = intersectionSize(
    titleTokens(a.canonicalTitle),
    titleTokens(b.canonicalTitle),
  );
  const denominator = Math.max(
    Math.min(a.keywords.length, b.keywords.length),
    1,
  );

  return Math.max(overlap / denominator, titleOverlap / 5);
}

function shouldGroup(a: NormalizedArticle, b: NormalizedArticle) {
  if (a.url === b.url) return true;
  if (a.normalizedTitle === b.normalizedTitle) return true;

  const score = similarity(a, b);

  return score >= 0.45 || (score >= 0.34 && intersectionSize(a.keywords, b.keywords) >= 3);
}

function deriveTopic(articles: NormalizedArticle[]) {
  const counts = new Map<string, number>();

  for (const article of articles) {
    for (const token of article.keywords) {
      counts.set(token, (counts.get(token) ?? 0) + 1);
    }
  }

  const topTokens = [...counts.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)
    .map(([token]) => token[0].toUpperCase() + token.slice(1));

  return topTokens.join(" / ") || "Top Story";
}

function makeCluster(articles: NormalizedArticle[]) {
  const sorted = [...articles].sort(
    (left, right) =>
      new Date(right.publishedAt).getTime() - new Date(left.publishedAt).getTime(),
  );
  const canonical = sorted[0] ?? articles[0];
  const keywords = Array.from(
    new Set(articles.flatMap((article) => article.keywords)),
  ).slice(0, 8);

  return {
    id: slugify(canonical.canonicalTitle),
    title: canonical.canonicalTitle,
    topic: deriveTopic(articles),
    articles: articles.slice(0, 5),
    keywords,
  } satisfies StoryCluster;
}

export function clusterHeadlines(
  articles: NormalizedArticle[],
  options?: {
    maxStories?: number;
    minSources?: number;
  },
) {
  const maxStories = options?.maxStories ?? 5;
  const minSources = options?.minSources ?? 2;
  const sorted = [...articles].sort(
    (left, right) =>
      new Date(right.publishedAt).getTime() - new Date(left.publishedAt).getTime(),
  );
  const consumed = new Set<string>();
  const clusters: StoryCluster[] = [];

  for (const article of sorted) {
    if (consumed.has(article.id)) continue;

    const bucket = [article];
    consumed.add(article.id);

    for (const candidate of sorted) {
      if (consumed.has(candidate.id)) continue;
      if (shouldGroup(article, candidate)) {
        bucket.push(candidate);
        consumed.add(candidate.id);
      }
    }

    clusters.push(makeCluster(bucket));
  }

  const thickClusters = clusters.filter(
    (cluster) => cluster.articles.length >= minSources,
  );
  const thinClusters = clusters.filter((cluster) => cluster.articles.length < minSources);

  return [...thickClusters, ...thinClusters]
    .sort((left, right) => {
      const sourceDelta = right.articles.length - left.articles.length;
      if (sourceDelta !== 0) return sourceDelta;

      return (
        new Date(right.articles[0]?.publishedAt ?? 0).getTime() -
        new Date(left.articles[0]?.publishedAt ?? 0).getTime()
      );
    })
    .slice(0, maxStories);
}
