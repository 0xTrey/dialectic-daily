import { StoryDialecticDraftSchema } from "@/lib/schema";
import { buildDialecticPrompt, DIALECTIC_SYSTEM_PROMPT } from "@/lib/prompts";
import type { StoryCluster, StoryDialectic, StoryEnvelope } from "@/types";

const DEFAULT_LLM_BASE_URL =
  process.env.DEEPSEEK_BASE_URL ??
  process.env.LLM_BASE_URL ??
  "https://api.deepseek.com";
const DEFAULT_LLM_MODEL =
  process.env.DEEPSEEK_MODEL ??
  process.env.LLM_MODEL ??
  "deepseek-chat";
const HAS_LIVE_LLM_KEY = Boolean(
  process.env.DEEPSEEK_API_KEY ?? process.env.LLM_API_KEY,
);

type StoryGenerationResult = StoryEnvelope;

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
  }>;
};

function hydrateStory(
  cluster: StoryCluster,
  parsed: Omit<StoryDialectic, "id" | "sources" | "generatedAt">,
) {
  const generatedAt = new Date().toISOString();

  return {
    story: {
      ...parsed,
      id: slugify(parsed.title),
      sources: cluster.articles.map((article) => ({
        title: article.canonicalTitle,
        url: article.url,
        publisher: article.publisher,
        publishedAt: article.publishedAt,
        summary: article.summary,
      })),
      generatedAt,
    },
    generatedAt,
  };
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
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
    throw new Error("Model response did not contain JSON.");
  }

  return cleaned.slice(firstBrace, lastBrace + 1);
}

function buildFallbackStory(cluster: StoryCluster, note?: string): StoryGenerationResult {
  const sources = cluster.articles.map((article) => ({
    title: article.canonicalTitle,
    url: article.url,
    publisher: article.publisher,
    publishedAt: article.publishedAt,
    summary: article.summary,
  }));
  const publishers = Array.from(
    new Set(cluster.articles.map((article) => article.publisher)),
  );
  const summaryText =
    cluster.articles
      .map((article) => article.summary)
      .filter(Boolean)
      .slice(0, 2)
      .join(" ") || `${cluster.title} is receiving fresh coverage across multiple outlets.`;
  const confidence: StoryDialectic["confidence"] =
    cluster.articles.length >= 4 ? "medium" : "low";
  const story: StoryDialectic = {
    id: slugify(cluster.title),
    title: cluster.title,
    topic: cluster.topic,
    sources,
    factualRecap: summaryText,
    dominantNarrative:
      publishers.length > 1
        ? `${publishers[0]} and peer outlets are largely framing this through the same headline logic.`
        : `${publishers[0] ?? "Available coverage"} is driving the initial framing of the story.`,
    argumentFor: [
      "Multiple outlets are pointing to the same headline facts, which usually means the basic event framing is stable.",
      "The dominant narrative matches the most immediate evidence surfaced in the current reporting window.",
      "Short-term readers need a working interpretation, and the mainstream read is the least speculative starting point.",
    ],
    argumentAgainst: [
      "The available reporting is early and likely reflects the first institutional frame rather than the full evidentiary picture.",
      "Several important unknowns remain unresolved, which makes the dominant narrative vulnerable to reversal as more facts arrive.",
      "Publisher incentives can overweight the most legible storyline even when alternative explanations are still viable.",
    ],
    stressTestFor: [
      "If later reporting undermines the key causal assumption in the first wave of coverage, the mainstream read weakens quickly.",
    ],
    stressTestAgainst: [
      "If follow-up reporting keeps confirming the same facts across independent outlets, the skeptical case loses force.",
    ],
    synthesis:
      "The safe reading is to trust the basic facts while treating the interpretive layer as provisional. Current evidence supports the dominant narrative more than its challenger, but not enough to treat that framing as settled.",
    confidence,
    whatToWatch: [
      "Whether follow-up reporting adds new primary evidence instead of repeating the first wave of summaries.",
      "Whether official documents, filings, or on-record statements materially change the current frame.",
      "Whether independent outlets converge on the same interpretation after more reporting time.",
    ],
    generatedAt: new Date().toISOString(),
  };

  return {
    story,
    mode: HAS_LIVE_LLM_KEY ? "fallback" : "demo",
    generatedAt: story.generatedAt,
    note:
      note ??
      "Structured fallback copy was used because the LLM was unavailable or returned invalid JSON.",
  };
}

async function requestStoryDraft(cluster: StoryCluster, extraInstruction?: string) {
  const apiKey = process.env.DEEPSEEK_API_KEY ?? process.env.LLM_API_KEY;
  const prefersJsonMode = DEFAULT_LLM_BASE_URL.includes("deepseek.com");

  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY is not configured.");
  }

  const response = await fetch(`${DEFAULT_LLM_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEFAULT_LLM_MODEL,
      temperature: 0.2,
      max_tokens: 1400,
      ...(prefersJsonMode ? { response_format: { type: "json_object" } } : {}),
      messages: [
        {
          role: "system",
          content: DIALECTIC_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: [
            buildDialecticPrompt(cluster),
            extraInstruction,
          ]
            .filter(Boolean)
            .join("\n\n"),
        },
      ],
    }),
    signal: AbortSignal.timeout(45_000),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`LLM request failed with ${response.status}: ${message}`);
  }

  const payload = (await response.json()) as ChatCompletionResponse;
  const content = payload.choices?.[0]?.message?.content;

  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    const text = content
      .map((part) => part.text ?? "")
      .join("")
      .trim();

    if (text) return text;
  }

  throw new Error("LLM response did not contain text content.");
}

export async function generateDialecticBrief(
  cluster: StoryCluster,
): Promise<StoryGenerationResult> {
  try {
    const firstPass = await requestStoryDraft(cluster);
    const parsed = StoryDialecticDraftSchema.parse(
      JSON.parse(extractJson(firstPass)),
    );
    const hydrated = hydrateStory(cluster, parsed);

    return {
      story: hydrated.story,
      mode: "live",
      generatedAt: hydrated.generatedAt,
    };
  } catch (firstError) {
    try {
      const secondPass = await requestStoryDraft(
        cluster,
        "Your previous response failed validation. Return bare JSON only, use the required keys exactly, and keep arrays concise.",
      );
      const parsed = StoryDialecticDraftSchema.parse(
        JSON.parse(extractJson(secondPass)),
      );
      const hydrated = hydrateStory(cluster, parsed);

      return {
        story: hydrated.story,
        mode: "live",
        generatedAt: hydrated.generatedAt,
      };
    } catch (secondError) {
      const note = [firstError, secondError]
        .filter((error) => error instanceof Error)
        .map((error) => error.message)
        .join(" | ");

      return buildFallbackStory(cluster, note);
    }
  }
}
