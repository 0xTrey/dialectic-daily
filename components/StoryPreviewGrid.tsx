import Link from "next/link";

import type { DailyDigest, StoryDialectic } from "@/types";

type StoryPreviewGridProps = {
  digest: DailyDigest;
};

function confidenceClass(confidence: StoryDialectic["confidence"]) {
  switch (confidence) {
    case "high":
      return "bg-emerald-100 text-emerald-900";
    case "medium":
      return "bg-amber-100 text-amber-950";
    default:
      return "bg-rose-100 text-rose-900";
  }
}

function truncate(value: string, length: number) {
  return value.length > length ? `${value.slice(0, length - 1).trim()}…` : value;
}

export function StoryPreviewGrid({ digest }: StoryPreviewGridProps) {
  return (
    <div className="grid gap-5 xl:grid-cols-3">
      {digest.stories.map((story) => (
        <Link
          key={story.id}
          href={`/story/${story.id}?entry=${digest.cacheKey ?? digest.date}`}
          className="group block h-full"
        >
          <article className="card-panel flex h-full flex-col rounded-[32px] p-6 transition duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_24px_60px_rgba(19,33,44,0.12)]">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/45">
                {story.topic}
              </p>
              <div
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${confidenceClass(
                  story.confidence,
                )}`}
              >
                {story.confidence}
              </div>
            </div>

            <h2 className="mt-4 font-serif text-[2rem] leading-tight text-foreground">
              {story.title}
            </h2>

            <p className="mt-4 text-sm leading-7 text-foreground/75">
              {truncate(story.factualRecap, 230)}
            </p>

            <div className="mt-6 grid gap-3">
              <div className="rounded-[22px] border border-black/8 bg-white/70 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
                  Case for
                </p>
                <p className="mt-2 text-sm leading-6 text-foreground/76">
                  {truncate(story.argumentFor[0] ?? story.dominantNarrative, 120)}
                </p>
              </div>

              <div className="rounded-[22px] border border-black/8 bg-white/70 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-cool)]">
                  Case against
                </p>
                <p className="mt-2 text-sm leading-6 text-foreground/76">
                  {truncate(story.argumentAgainst[0] ?? story.synthesis, 120)}
                </p>
              </div>
            </div>

            <div className="mt-auto flex items-center justify-between gap-3 pt-6 text-sm font-semibold text-foreground/62">
              <span>{story.sources.length} sources</span>
              <span className="text-foreground transition group-hover:translate-x-0.5">
                Read full brief
              </span>
            </div>
          </article>
        </Link>
      ))}
    </div>
  );
}
