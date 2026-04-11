import { buildPastedArticleCluster, getRelatedCoverageForArticle } from "@/lib/perplexity";
import { scrapeArticle } from "@/lib/scrape";
import { generateDialecticBrief } from "@/lib/llm";
import type { AnalyzeUrlResponse, SourceArticle } from "@/types";

function fallbackTopic(title: string) {
  return title
    .split(/[:|-]/)
    .at(0)
    ?.replace(/\s+/g, " ")
    .trim() || "Pasted article";
}

export async function analyzeUrl(url: string): Promise<AnalyzeUrlResponse> {
  const scraped = await scrapeArticle(url);
  const sourceArticle: SourceArticle = {
    title: scraped.title,
    url: scraped.url,
    publisher: scraped.publisher,
    publishedAt: scraped.publishedAt,
    summary: scraped.summary,
  };

  const notes: string[] = [];
  let topic = fallbackTopic(scraped.title);
  let relatedSources: SourceArticle[] = [];

  if (process.env.PERPLEXITY_API_KEY) {
    try {
      const related = await getRelatedCoverageForArticle({
        title: scraped.title,
        summary: `${scraped.summary}\n\n${scraped.content.slice(0, 1800)}`,
        url: scraped.url,
      });

      topic = related.topic || topic;
      relatedSources = related.sources;

      if (related.note) {
        notes.push(related.note);
      }
    } catch (error) {
      if (error instanceof Error) {
        notes.push(`Perplexity related coverage lookup failed: ${error.message}`);
      }
    }
  } else {
    notes.push(
      "Perplexity search is not configured, so this analysis is grounded in the pasted article alone.",
    );
  }

  const cluster = buildPastedArticleCluster({
    title: scraped.title,
    topic,
    article: sourceArticle,
    relatedSources,
  });
  const result = await generateDialecticBrief(cluster);

  return {
    ...result,
    sourceUrl: scraped.url,
    note: [...notes, result.note].filter(Boolean).join(" | ") || undefined,
  };
}
