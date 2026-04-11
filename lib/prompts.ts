import type { StoryCluster } from "@/types";

const MAX_SUMMARY_LENGTH = 320;

function summarizeSource(summary?: string) {
  if (!summary) return "No summary was available. Rely on the headline, publisher, and timestamp.";

  return summary.length > MAX_SUMMARY_LENGTH
    ? `${summary.slice(0, MAX_SUMMARY_LENGTH).trim()}...`
    : summary;
}

export const DIALECTIC_SYSTEM_PROMPT = `You are an evidence-disciplined news analyst.
Your job is to help the reader understand the strongest case for competing interpretations of a current event without pretending both sides are equally supported.

Rules:
- Distinguish facts from interpretation.
- Use only supplied source material.
- Ground the factual recap in at least three supplied sources when three are available.
- Steelman both sides.
- Do not invent evidence.
- If the evidence is lopsided, say so.
- If one supplied source is primarily argument or opinion, identify that explicitly instead of treating it as a neutral fact source.
- Prefer source diversity across publishers and editorial frames when the supplied material supports it, but do not force false political symmetry.
- Be concise, readable, and explicit about uncertainty.
- Return valid JSON only. No markdown fences.`;

export function buildDialecticPrompt(cluster: StoryCluster) {
  const sources = cluster.articles
    .map((article, index) => {
      return [
        `Source ${index + 1}:`,
        `headline: ${article.canonicalTitle}`,
        `publisher: ${article.publisher}`,
        `publishedAt: ${article.publishedAt}`,
        `url: ${article.url}`,
        `summary: ${summarizeSource(article.summary)}`,
      ].join("\n");
    })
    .join("\n\n");

  return `Given the following current news cluster, produce a structured dialectic brief.

Inputs:
- headline: ${cluster.title}
- topic: ${cluster.topic}
- source list with publisher, timestamp, URL, and summary/snippet

${sources}

Tasks:
1. Write a factual recap in 2 to 4 sentences grounded in at least three supplied sources when available.
2. Infer the dominant narrative in mainstream coverage.
3. Write the strongest argument supporting that narrative.
4. Write the strongest counterargument.
5. Stress test both sides by naming the most important weakness in each.
6. Write a final balanced synthesis that states:
   - what is well supported
   - what is uncertain
   - whether one side is currently better supported
7. Assign a confidence label: low, medium, or high.
8. List 1 to 3 things to watch that would materially change the conclusion.
9. Run one short internal revision step before answering, but return only the final JSON.
10. Avoid false balance if the evidence is lopsided.
11. If the supplied sources are too thin or too ideologically narrow for a strong recap, reflect that in the confidence and synthesis instead of pretending the evidence base is broader than it is.

Return JSON with exactly these keys:
{
  "title": string,
  "topic": string,
  "factualRecap": string,
  "dominantNarrative": string,
  "argumentFor": string[],
  "argumentAgainst": string[],
  "stressTestFor": string[],
  "stressTestAgainst": string[],
  "synthesis": string,
  "confidence": "low" | "medium" | "high",
  "whatToWatch": string[]
}`;
}
