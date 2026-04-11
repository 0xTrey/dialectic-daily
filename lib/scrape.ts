import { publisherFromUrl, stripHtml } from "@/lib/articles";

export type ScrapedArticle = {
  title: string;
  url: string;
  publisher: string;
  publishedAt: string;
  summary: string;
  content: string;
};

function cleanText(value?: string | null) {
  if (!value) return "";
  return (
    stripHtml(
      value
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
        ),
    )?.replace(/\s+/g, " ").trim() ?? ""
  );
}

function summarizeContent(excerpt: string, content: string) {
  const source = excerpt || content;
  if (!source) return "No reliable excerpt was available from the pasted URL.";

  return source.length > 420 ? `${source.slice(0, 417).trim()}...` : source;
}

function parseAttributes(tag: string) {
  const attributes: Record<string, string> = {};

  for (const match of tag.matchAll(
    /([a-zA-Z_:.-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g,
  )) {
    const key = match[1]?.toLowerCase();
    const value = match[3] ?? match[4] ?? match[5] ?? "";

    if (key) {
      attributes[key] = value;
    }
  }

  return attributes;
}

function getMetaContent(html: string, keys: string[]) {
  const wanted = new Set(keys.map((key) => key.toLowerCase()));

  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = match[0];
    const attributes = parseAttributes(tag);
    const key =
      attributes.property ??
      attributes.name ??
      attributes.itemprop ??
      attributes["http-equiv"];
    const content = attributes.content?.trim();

    if (key && content && wanted.has(key.toLowerCase())) {
      return cleanText(content);
    }
  }

  return "";
}

function getTitleFromHtml(html: string) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return cleanText(match?.[1]);
}

function extractContentRegion(html: string) {
  const matchers = [
    /<article\b[^>]*>([\s\S]*?)<\/article>/i,
    /<main\b[^>]*>([\s\S]*?)<\/main>/i,
    /<body\b[^>]*>([\s\S]*?)<\/body>/i,
  ];

  for (const pattern of matchers) {
    const match = html.match(pattern);
    const block = match?.[1];

    if (block) {
      return block;
    }
  }

  return html;
}

function extractReadableText(html: string) {
  const block = extractContentRegion(html)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, " ")
    .replace(/<form\b[^>]*>[\s\S]*?<\/form>/gi, " ")
    .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, " ");

  const cleaned = cleanText(block);
  if (cleaned.length >= 180) return cleaned;

  return cleanText(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " "),
  );
}

export async function scrapeArticle(url: string): Promise<ScrapedArticle> {
  const parsedUrl = new URL(url);
  const response = await fetch(url, {
    headers: {
      "user-agent":
        "DialecticDigest/0.2 (+https://dialectic-digest.vercel.app)",
      accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    throw new Error(`URL fetch failed with ${response.status}.`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) {
    throw new Error("The pasted URL did not return an HTML document.");
  }

  const html = await response.text();
  const title = cleanText(
    getMetaContent(html, ["og:title", "twitter:title", "headline"]) ||
      getTitleFromHtml(html),
  );

  const excerpt = cleanText(
    getMetaContent(html, [
      "description",
      "og:description",
      "twitter:description",
    ]),
  );

  const content = extractReadableText(html);

  if (!title || content.length < 180) {
    throw new Error("The pasted URL did not expose enough readable article text.");
  }

  const publisher =
    cleanText(
      getMetaContent(html, [
        "og:site_name",
        "application-name",
        "publisher",
      ]),
    ) || publisherFromUrl(parsedUrl.toString());

  const publishedAt =
    cleanText(
      getMetaContent(html, [
        "article:published_time",
        "parsely-pub-date",
        "pubdate",
        "datepublished",
        "og:updated_time",
      ]),
    ) || new Date().toISOString();

  return {
    title,
    url: parsedUrl.toString(),
    publisher,
    publishedAt,
    summary: summarizeContent(excerpt, content),
    content: content.slice(0, 8_000),
  };
}
