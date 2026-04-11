import type { NormalizedArticle, SourceArticle, StoryCluster } from "@/types";

const STOPWORDS = new Set([
  "a",
  "about",
  "after",
  "amid",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "how",
  "in",
  "into",
  "is",
  "its",
  "new",
  "on",
  "of",
  "over",
  "says",
  "the",
  "this",
  "to",
  "up",
  "with",
]);

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function stripHtml(value?: string) {
  if (!value) return undefined;

  const decoded = value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, digits) =>
      String.fromCodePoint(Number.parseInt(digits, 10)),
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, digits) =>
      String.fromCodePoint(Number.parseInt(digits, 16)),
    );

  return decoded
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeTitle(rawTitle: string) {
  return rawTitle
    .replace(/\s+-\s+[^-]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
}

export function publisherFromUrl(value: string) {
  try {
    const hostname = new URL(value).hostname.replace(/^www\./, "");
    const [head] = hostname.split(".");

    if (!head) return "Unknown publisher";

    return head
      .split("-")
      .filter(Boolean)
      .map((part) => part[0]?.toUpperCase() + part.slice(1))
      .join(" ");
  } catch {
    return "Unknown publisher";
  }
}

function clampSummary(summary?: string) {
  if (!summary) return undefined;

  const cleaned = stripHtml(summary);
  if (!cleaned) return undefined;

  return cleaned.length > 420 ? `${cleaned.slice(0, 417).trim()}...` : cleaned;
}

export function enrichArticle(article: SourceArticle): NormalizedArticle {
  const canonicalTitle = normalizeTitle(article.title);
  const normalizedTitle = canonicalTitle.toLowerCase();
  const keywords = Array.from(new Set(tokenize(canonicalTitle))).slice(0, 8);

  return {
    ...article,
    title: canonicalTitle,
    publisher: article.publisher.trim() || publisherFromUrl(article.url),
    summary: clampSummary(article.summary),
    id: slugify(`${canonicalTitle}-${article.publisher}-${article.publishedAt}`),
    canonicalTitle,
    normalizedTitle,
    keywords,
  };
}

export function normalizeSourceArticles(sources: SourceArticle[]) {
  return sources.map(enrichArticle);
}

export function dedupeNormalizedArticles(articles: NormalizedArticle[]) {
  const seen = new Set<string>();

  return articles.filter((article) => {
    const key = `${article.normalizedTitle}:${article.publisher.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function dedupeSourceArticles(sources: SourceArticle[]) {
  const seen = new Set<string>();

  return sources.filter((source) => {
    const key = `${normalizeTitle(source.title).toLowerCase()}:${source.url}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function buildStoryCluster(input: {
  title: string;
  topic: string;
  sources: SourceArticle[];
}) {
  const articles = normalizeSourceArticles(dedupeSourceArticles(input.sources)).slice(0, 5);
  const keywords = Array.from(
    new Set(articles.flatMap((article) => article.keywords)),
  ).slice(0, 8);

  return {
    id: slugify(input.title),
    title: normalizeTitle(input.title),
    topic: input.topic.trim() || "Top Story",
    articles,
    keywords,
  } satisfies StoryCluster;
}
