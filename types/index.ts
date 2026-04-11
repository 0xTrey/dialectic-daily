import type { DigestEditionKey } from "@/lib/digest-edition";

export type SourceArticle = {
  title: string;
  url: string;
  publisher: string;
  publishedAt: string;
  summary?: string;
};

export type NormalizedArticle = SourceArticle & {
  id: string;
  canonicalTitle: string;
  normalizedTitle: string;
  keywords: string[];
};

export type StoryCluster = {
  id: string;
  title: string;
  topic: string;
  articles: NormalizedArticle[];
  keywords: string[];
};

export type StoryDialectic = {
  id: string;
  title: string;
  topic: string;
  sources: SourceArticle[];
  factualRecap: string;
  dominantNarrative: string;
  argumentFor: string[];
  argumentAgainst: string[];
  stressTestFor: string[];
  stressTestAgainst: string[];
  synthesis: string;
  confidence: "low" | "medium" | "high";
  whatToWatch: string[];
  generatedAt: string;
};

export type DailyDigest = {
  date: string;
  editionKey?: DigestEditionKey;
  editionLabel?: string;
  cacheKey?: string;
  stories: StoryDialectic[];
};

export type HeadlineMode = "live" | "demo";
export type DigestMode =
  | "cache"
  | "live"
  | "demo"
  | "fallback"
  | "unavailable";

export type HeadlineClusterPreview = {
  id: string;
  title: string;
  topic: string;
  sourceCount: number;
  sources: SourceArticle[];
};

export type HeadlinesResponse = {
  clusters: HeadlineClusterPreview[];
  mode: HeadlineMode;
  provider: string;
  note?: string;
};

export type DigestEnvelope = {
  digest: DailyDigest;
  mode: DigestMode;
  generatedAt: string;
  note?: string;
};

export type DigestUnavailableResponse = {
  digest: null;
  mode: "unavailable";
  generatedAt: string;
  note: string;
};

export type DigestApiResponse = DigestEnvelope | DigestUnavailableResponse;

export type StoryEnvelope = {
  story: StoryDialectic;
  mode: Exclude<DigestMode, "cache" | "unavailable">;
  generatedAt: string;
  note?: string;
};

export type AnalyzeUrlResponse = StoryEnvelope & {
  sourceUrl: string;
};
