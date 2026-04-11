import { z } from "zod";

import {
  buildStoryCluster,
  publisherFromUrl,
  slugify,
} from "@/lib/articles";
import type { HeadlineMode, SourceArticle, StoryCluster } from "@/types";

const PERPLEXITY_API_URL = "https://api.perplexity.ai/chat/completions";
const DEFAULT_PERPLEXITY_MODEL = process.env.PERPLEXITY_MODEL ?? "sonar-pro";

const PerplexitySourceSchema = z.object({
  title: z.string().min(5),
  url: z.string().url(),
  publisher: z.string().optional(),
  publishedAt: z.string().optional(),
  summary: z.string().optional(),
});

const TopStoriesSchema = z.object({
  stories: z.array(
    z.object({
      title: z.string().min(5),
      topic: z.string().min(2),
      sources: z.array(PerplexitySourceSchema).min(1).max(5),
    }),
  ).min(1).max(5),
});

const RelatedCoverageSchema = z.object({
  topic: z.string().min(2),
  relatedSources: z.array(PerplexitySourceSchema).max(4),
});

type PerplexityResponse = {
  choices?: Array<{
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
  }>;
};

type TopStoryClusterResult = {
  clusters: StoryCluster[];
  mode: HeadlineMode;
  provider: string;
  note?: string;
};

function absoluteTodayLabel() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Chicago",
  }).format(new Date());
}

function stripCodeFences(value: string) {
  return value
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function extractJson(value: string) {
  const cleaned = stripCodeFences(value);
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error("Perplexity response did not contain JSON.");
  }

  return cleaned.slice(firstBrace, lastBrace + 1);
}

function toTextContent(
  content?: string | Array<{ type?: string; text?: string }>,
) {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content.map((part) => part.text ?? "").join("").trim();
  }

  throw new Error("Perplexity response did not contain text content.");
}

function sanitizeSource(
  source: z.infer<typeof PerplexitySourceSchema>,
): SourceArticle {
  return {
    title: source.title.trim(),
    url: source.url,
    publisher: source.publisher?.trim() || publisherFromUrl(source.url),
    publishedAt: source.publishedAt?.trim() || new Date().toISOString(),
    summary: source.summary?.trim(),
  };
}

async function requestPerplexity(messages: Array<{ role: "system" | "user"; content: string }>) {
  const apiKey = process.env.PERPLEXITY_API_KEY;

  if (!apiKey) {
    throw new Error("PERPLEXITY_API_KEY is not configured.");
  }

  const response = await fetch(PERPLEXITY_API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEFAULT_PERPLEXITY_MODEL,
      temperature: 0.1,
      max_tokens: 2200,
      messages,
    }),
    signal: AbortSignal.timeout(45_000),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Perplexity request failed with ${response.status}: ${message}`);
  }

  const payload = (await response.json()) as PerplexityResponse;
  return toTextContent(payload.choices?.[0]?.message?.content);
}

async function requestTopStoriesJson(limit: number) {
  const content = await requestPerplexity([
    {
      role: "system",
      content:
        "You are a news assignment editor. Use live web search. Return bare JSON only with no markdown and no commentary.",
    },
    {
      role: "user",
      content: `Today is ${absoluteTodayLabel()}.

Select the ${limit} most consequential, distinct stories in the current U.S. and global English-language news cycle.

Rules:
- Pick stories that are materially different from each other.
- Exclude duplicates and near-duplicates.
- Prefer stories with multiple reputable outlets covering the same event.
- For each story, provide 3 to 5 direct article URLs from different publishers where possible.
- Keep source summaries factual and compact.
- Use only current coverage, ideally from the last 24 hours.
- Return JSON only.

Return:
{
  "stories": [
    {
      "title": "story headline",
      "topic": "short topic label",
      "sources": [
        {
          "title": "article title",
          "url": "https://...",
          "publisher": "publisher name",
          "publishedAt": "ISO timestamp if available",
          "summary": "1 to 2 sentence factual summary"
        }
      ]
    }
  ]
}`,
    },
  ]);

  return TopStoriesSchema.parse(JSON.parse(extractJson(content)));
}

async function requestRelatedCoverageJson(input: {
  title: string;
  summary: string;
  url: string;
}) {
  const content = await requestPerplexity([
    {
      role: "system",
      content:
        "You find corroborating and competing coverage for current-events articles. Return bare JSON only.",
    },
    {
      role: "user",
      content: `Find additional reporting for this article.

Article title: ${input.title}
Article URL: ${input.url}
Article summary:
${input.summary}

Rules:
- Return coverage about the same event, policy fight, or dispute.
- Prefer different publishers from the original article.
- Prefer at least three total publishers across the combined source set when possible.
- When available, include a mix of wire, mainstream, international, or ideologically distinct reporting without inventing balance.
- Use direct article URLs.
- Keep summaries factual and short.
- Return 3 to 4 related sources when possible.

Return:
{
  "topic": "short topic label",
  "relatedSources": [
    {
      "title": "article title",
      "url": "https://...",
      "publisher": "publisher name",
      "publishedAt": "ISO timestamp if available",
      "summary": "brief factual summary"
    }
  ]
}`,
    },
  ]);

  return RelatedCoverageSchema.parse(JSON.parse(extractJson(content)));
}

export async function getPerplexityTopStoryClusters(
  limit = 3,
): Promise<TopStoryClusterResult> {
  const parsed = await requestTopStoriesJson(limit);
  const clusters = parsed.stories.map((story) =>
    buildStoryCluster({
      title: story.title,
      topic: story.topic,
      sources: story.sources.map(sanitizeSource),
    }),
  );

  return {
    clusters,
    mode: "live",
    provider: `Perplexity ${DEFAULT_PERPLEXITY_MODEL}`,
    note:
      clusters.length < limit
        ? `Perplexity returned ${clusters.length} live story candidates, so the digest may show fewer than three stories.`
        : "Top stories were sourced with Perplexity live search before DeepSeek generated the dialectic brief.",
  };
}

export async function getRelatedCoverageForArticle(input: {
  title: string;
  summary: string;
  url: string;
}) {
  const parsed = await requestRelatedCoverageJson(input);

  return {
    topic: parsed.topic,
    sources: parsed.relatedSources.map(sanitizeSource),
    provider: `Perplexity ${DEFAULT_PERPLEXITY_MODEL}`,
    note:
      parsed.relatedSources.length > 0
        ? "Added related coverage from Perplexity search before generating the article analysis."
        : "Perplexity search did not find enough related coverage, so the analysis leaned on the pasted article itself.",
  };
}

export function buildPastedArticleCluster(input: {
  title: string;
  topic: string;
  article: SourceArticle;
  relatedSources: SourceArticle[];
}) {
  return buildStoryCluster({
    title: input.title,
    topic: input.topic,
    sources: [input.article, ...input.relatedSources],
  });
}

export function makeArticleId(url: string) {
  return slugify(url);
}
