export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://dialectic-daily.com";

export type LibraryItem = {
  href: string;
  title: string;
  description: string;
  kind: "guide" | "policy" | "example";
};

export const libraryItems: LibraryItem[] = [
  {
    href: "/about",
    title: "Methodology",
    description:
      "What Dialectic Daily is trying to do, what it is not trying to do, and how each brief is assembled.",
    kind: "guide",
  },
  {
    href: "/guides/how-to-read-a-brief",
    title: "How To Read A Brief",
    description:
      "A practical guide to using the factual recap, the two cases, the stress tests, and the final synthesis.",
    kind: "guide",
  },
  {
    href: "/guides/how-sources-are-chosen",
    title: "How Sources Are Chosen",
    description:
      "How seed coverage is selected, how related reporting is added, and why some stories are rejected as too thin.",
    kind: "guide",
  },
  {
    href: "/guides/what-confidence-means",
    title: "What Confidence Means",
    description:
      "The meaning of high, medium, and low confidence, and what would have to change for a story read to move.",
    kind: "guide",
  },
  {
    href: "/standards",
    title: "Editorial Standards",
    description:
      "Sourcing rules, AI disclosure, advertising separation, and the standards used to decide whether a brief is publishable.",
    kind: "policy",
  },
  {
    href: "/faq",
    title: "FAQ",
    description:
      "Answers to the most common questions about who this is for, how it is made, and where its limits are.",
    kind: "policy",
  },
  {
    href: "/contact",
    title: "Contact",
    description:
      "How to send corrections, report a broken source, ask a question, or reach the publisher directly.",
    kind: "policy",
  },
  {
    href: "/examples/social-media-liability",
    title: "Worked Example",
    description:
      "A full walkthrough of the dialectic format on a real public-policy style dispute so readers can inspect the shape of the output.",
    kind: "example",
  },
];
