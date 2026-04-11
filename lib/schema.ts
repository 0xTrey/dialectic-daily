import { z } from "zod";

export const SourceArticleSchema = z.object({
  title: z.string().min(5),
  url: z.string().url(),
  publisher: z.string().min(2),
  publishedAt: z.string().min(5),
  summary: z.string().optional(),
});

export const StoryDialecticDraftSchema = z.object({
  title: z.string().min(5),
  topic: z.string().min(2),
  factualRecap: z.string().min(40).max(700),
  dominantNarrative: z.string().min(20).max(260),
  argumentFor: z.array(z.string().min(10).max(280)).min(2).max(4),
  argumentAgainst: z.array(z.string().min(10).max(280)).min(2).max(4),
  stressTestFor: z.array(z.string().min(10).max(240)).min(1).max(3),
  stressTestAgainst: z.array(z.string().min(10).max(240)).min(1).max(3),
  synthesis: z.string().min(40).max(700),
  confidence: z.enum(["low", "medium", "high"]),
  whatToWatch: z.array(z.string().min(10).max(180)).min(1).max(3),
});

export const StoryDialecticSchema = StoryDialecticDraftSchema.extend({
  id: z.string().min(3),
  sources: z.array(SourceArticleSchema).min(1).max(5),
  generatedAt: z.string().min(5),
});

export const DailyDigestSchema = z.object({
  date: z.string().min(8),
  editionKey: z.enum(["morning", "midday", "evening"]).optional(),
  editionLabel: z.string().min(3).optional(),
  cacheKey: z.string().min(3).optional(),
  stories: z.array(StoryDialecticSchema).min(1).max(5),
});

export const GenerateStoryInputSchema = z.object({
  title: z.string().min(5),
  topic: z.string().min(2),
  sources: z.array(SourceArticleSchema).min(1).max(5),
});

export const AnalyzeUrlInputSchema = z.object({
  url: z.string().url(),
});
