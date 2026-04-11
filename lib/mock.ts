import { buildStoryCluster } from "@/lib/articles";
import type { SourceArticle } from "@/types";

export function getMockSourceArticles(): SourceArticle[] {
  return [
    {
      title: "Court ruling on teen social media design liability triggers fresh regulation push",
      url: "https://example.com/demo/social-liability-1",
      publisher: "Demo Wire",
      publishedAt: "2026-03-28T08:15:00.000Z",
      summary:
        "A jury verdict against two large platforms is being framed as a product design case rather than a speech case, with lawmakers citing it as proof that youth safety rules need more teeth.",
    },
    {
      title: "Appeals experts warn social platform liability verdict could reshape product lawsuits",
      url: "https://example.com/demo/social-liability-2",
      publisher: "Policy Ledger",
      publishedAt: "2026-03-28T09:05:00.000Z",
      summary:
        "Legal analysts say the verdict may create a template for future cases if courts continue to treat recommendation mechanics as product design choices outside classic platform immunity defenses.",
    },
    {
      title: "Fed holds rates steady as officials signal inflation risk is easing unevenly",
      url: "https://example.com/demo/fed-1",
      publisher: "Market Current",
      publishedAt: "2026-03-28T10:30:00.000Z",
      summary:
        "Officials kept rates unchanged and emphasized that inflation is cooling more slowly in services than in goods, leaving room for multiple interpretations of the next move.",
    },
    {
      title: "Wall Street splits on whether the Fed is finally ready to pivot later this year",
      url: "https://example.com/demo/fed-2",
      publisher: "Capital Dispatch",
      publishedAt: "2026-03-28T11:12:00.000Z",
      summary:
        "Investors took the same statement in opposite directions, with some reading it as a green light for cuts and others focusing on still-sticky wage and shelter data.",
    },
    {
      title: "U.S. chip export proposal raises new questions for AI competition with China",
      url: "https://example.com/demo/chips-1",
      publisher: "Tech Sentinel",
      publishedAt: "2026-03-28T12:20:00.000Z",
      summary:
        "A draft policy would tighten advanced chip shipments while leaving room for licensing exceptions, intensifying the debate between national security hawks and innovation pragmatists.",
    },
    {
      title: "Startups warn proposed AI chip controls could hurt domestic builders as much as rivals",
      url: "https://example.com/demo/chips-2",
      publisher: "Founder Brief",
      publishedAt: "2026-03-28T13:02:00.000Z",
      summary:
        "Smaller model builders argue that export complexity and supply constraints could spill back into the U.S. market by raising prices and slowing infrastructure expansion.",
    },
    {
      title: "New AI chip export draft sharpens split between security-first and growth-first camps",
      url: "https://example.com/demo/chips-3",
      publisher: "Global Affairs Desk",
      publishedAt: "2026-03-28T13:40:00.000Z",
      summary:
        "Analysts say the real dispute is less about whether controls are justified than about how much economic pain policymakers are willing to accept to slow capability transfers.",
    },
  ];
}

export function getMockStoryClusters() {
  const articles = getMockSourceArticles();

  return [
    buildStoryCluster({
      title:
        "Court ruling on teen social media design liability triggers fresh regulation push",
      topic: "Platform Liability / Youth Safety",
      sources: articles.slice(0, 2),
    }),
    buildStoryCluster({
      title: "Fed holds rates steady as officials signal inflation risk is easing unevenly",
      topic: "Federal Reserve / Rates",
      sources: articles.slice(2, 4),
    }),
    buildStoryCluster({
      title: "U.S. chip export proposal raises new questions for AI competition with China",
      topic: "AI Chips / China Policy",
      sources: articles.slice(4, 7),
    }),
  ];
}
