import { XMLParser } from "fast-xml-parser";

import {
  dedupeNormalizedArticles,
  enrichArticle,
  normalizeSourceArticles,
  normalizeTitle,
  stripHtml,
} from "@/lib/articles";
import { getMockSourceArticles } from "@/lib/mock";
import type { HeadlineMode, NormalizedArticle } from "@/types";

const GOOGLE_NEWS_RSS_URL =
  "https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en";
const NEWS_API_URL =
  "https://newsapi.org/v2/top-headlines?country=us&language=en&pageSize=18";
const MIN_LIVE_HEADLINE_COUNT = 3;

type HeadlinesResult = {
  articles: NormalizedArticle[];
  mode: HeadlineMode;
  provider: string;
  note?: string;
};

type HeadlinesOptions = {
  preferredProvider?: "google-news-rss" | "newsapi" | "auto";
};

type GoogleNewsItem = {
  title?: string;
  link?: string;
  pubDate?: string;
  description?: string;
  source?: { "#text"?: string } | string;
};

function normalizeMockArticles() {
  return getMockSourceArticles().map(enrichArticle);
}

async function fetchGoogleNewsFeed(): Promise<NormalizedArticle[]> {
  const response = await fetch(GOOGLE_NEWS_RSS_URL, {
    headers: {
      "user-agent":
        "DialecticDaily/0.1 (+https://github.com/0xTrey/dialectic-daily)",
    },
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    throw new Error(`Google News RSS returned ${response.status}`);
  }

  const xml = await response.text();
  const parser = new XMLParser({
    ignoreAttributes: false,
    parseTagValue: true,
    trimValues: true,
    processEntities: false,
    htmlEntities: false,
  });

  const parsed = parser.parse(xml) as {
    rss?: {
      channel?: {
        item?: GoogleNewsItem | GoogleNewsItem[];
      };
    };
  };

  const items = parsed.rss?.channel?.item;
  const list = Array.isArray(items) ? items : items ? [items] : [];

  return list
    .map((item, index) => {
      const title = item.title?.trim();
      const rawPublisher =
        typeof item.source === "string"
          ? item.source
          : item.source?.["#text"]?.trim();

      if (!title || !item.link) return null;

      const normalizedTitle = normalizeTitle(title);
      const publisher =
        rawPublisher ??
        title.split(" - ").at(-1)?.trim() ??
        `Source ${index + 1}`;

      return enrichArticle({
        title: normalizedTitle,
        url: item.link,
        publisher,
        publishedAt: item.pubDate
          ? new Date(item.pubDate).toISOString()
          : new Date().toISOString(),
        summary: stripHtml(item.description),
      });
    })
    .filter((article): article is NormalizedArticle => Boolean(article));
}

async function fetchNewsApiFeed(apiKey: string): Promise<NormalizedArticle[]> {
  const response = await fetch(NEWS_API_URL, {
    headers: {
      "X-Api-Key": apiKey,
    },
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    throw new Error(`News API returned ${response.status}`);
  }

  const payload = (await response.json()) as {
    articles?: Array<{
      title?: string;
      url?: string;
      publishedAt?: string;
      description?: string;
      source?: { name?: string };
    }>;
  };

  return (payload.articles ?? [])
    .map((article) => {
      if (!article.title || !article.url || !article.source?.name) return null;

      return enrichArticle({
        title: normalizeTitle(article.title),
        url: article.url,
        publisher: article.source.name,
        publishedAt: article.publishedAt ?? new Date().toISOString(),
        summary: stripHtml(article.description),
      });
    })
    .filter((article): article is NormalizedArticle => Boolean(article));
}

export async function getTopHeadlines(
  options?: HeadlinesOptions,
): Promise<HeadlinesResult> {
  const newsApiKey = process.env.NEWS_API_KEY;
  const preferredProvider = options?.preferredProvider ?? "google-news-rss";

  try {
    let provider = "google-news-rss";
    let feed: NormalizedArticle[];

    if (preferredProvider === "newsapi" && newsApiKey) {
      provider = "newsapi";
      feed = await fetchNewsApiFeed(newsApiKey);
    } else {
      try {
        feed = await fetchGoogleNewsFeed();
      } catch (error) {
        if (!newsApiKey || preferredProvider === "google-news-rss") {
          throw error;
        }

        provider = "newsapi";
        feed = await fetchNewsApiFeed(newsApiKey);
      }
    }

    const liveArticles = dedupeNormalizedArticles(feed).slice(0, 18);

    if (liveArticles.length < MIN_LIVE_HEADLINE_COUNT) {
      return {
        articles: normalizeMockArticles(),
        mode: "demo",
        provider: "demo",
        note:
          "The live feed returned fewer than three distinct stories, so demo stories were used instead.",
      };
    }

    return {
      articles: liveArticles,
      mode: "live",
      provider,
    };
  } catch (error) {
    return {
      articles: normalizeMockArticles(),
      mode: "demo",
      provider: "demo",
      note:
        error instanceof Error
          ? `Fell back to demo stories because the headline provider failed: ${error.message}`
          : "Fell back to demo stories because the headline provider failed.",
    };
  }
}

export { normalizeSourceArticles };
