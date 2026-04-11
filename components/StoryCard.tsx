import Link from "next/link";

import { SourceList } from "@/components/SourceList";
import type { StoryDialectic } from "@/types";

type StoryCardProps = {
  story: StoryDialectic;
  entryKey: string;
  detail?: boolean;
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

function confidenceExplanation(confidence: StoryDialectic["confidence"]) {
  switch (confidence) {
    case "high":
      return "Multiple sources line up and the core facts look stable.";
    case "medium":
      return "The broad shape is clear, but some evidence is still partial or moving.";
    default:
      return "Coverage is thin, contested, or too incomplete to lean hard on one read.";
  }
}

function formatTimestamp(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-sm leading-6 text-foreground/78">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function selectRecapSources(sources: StoryDialectic["sources"]) {
  const seenPublishers = new Set<string>();

  return sources.filter((source) => {
    const key = source.publisher.trim().toLowerCase();
    if (seenPublishers.has(key)) {
      return false;
    }

    seenPublishers.add(key);
    return true;
  }).slice(0, 3);
}

export function StoryCard({ story, entryKey, detail = false }: StoryCardProps) {
  const recapSources = selectRecapSources(story.sources);

  return (
    <article className="card-panel rounded-[32px] p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-foreground/45">
            <span>{story.topic}</span>
            <span>·</span>
            <span>{story.sources.length} sources</span>
          </div>
          <h2 className="max-w-4xl font-serif text-3xl leading-tight text-foreground md:text-[2.5rem]">
            {story.title}
          </h2>
        </div>
        <div className="space-y-2 text-right">
          <div
            className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${confidenceClass(
              story.confidence,
            )}`}
          >
            {story.confidence} confidence
          </div>
          <p className="max-w-52 text-xs leading-5 text-foreground/55">
            {confidenceExplanation(story.confidence)}
          </p>
        </div>
      </div>

      <div className="space-y-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.8fr)]">
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="eyebrow">Factual recap</div>
              <p className="max-w-4xl text-base leading-8 text-foreground/82 md:text-lg">
                {story.factualRecap}
              </p>
              {recapSources.length > 0 ? (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/45">
                    Recap sources
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recapSources.map((source) => (
                      <a
                        key={source.url}
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-black/10 bg-white/80 px-3 py-1.5 text-xs font-semibold text-foreground/78 transition-transform hover:-translate-y-0.5"
                      >
                        {source.publisher}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="rounded-[24px] border border-black/8 bg-white/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/45">
                Dominant narrative
              </p>
              <p className="mt-3 text-sm leading-7 text-foreground/78">
                {story.dominantNarrative}
              </p>
            </div>
          </div>

          <div className="rounded-[28px] border border-black/8 bg-[linear-gradient(180deg,rgba(179,90,53,0.08),rgba(35,77,81,0.08))] p-5">
            <div className="eyebrow">Balanced read</div>
            <p className="mt-4 text-sm leading-7 text-foreground/78">
              {story.synthesis}
            </p>
            <div className="mt-6">
              <div className="eyebrow">Watch list</div>
              <BulletList items={story.whatToWatch} />
            </div>
            <p className="mt-5 text-sm text-foreground/55">
              Generated {formatTimestamp(story.generatedAt)}
            </p>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-[24px] border border-black/8 bg-white/60 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
              Case for
            </p>
            <div className="mt-4 space-y-4">
              <BulletList items={story.argumentFor} />
              <div className="rounded-2xl bg-black/[0.03] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/45">
                  Stress test
                </p>
                <BulletList items={story.stressTestFor} />
              </div>
            </div>
          </section>

          <section className="rounded-[24px] border border-black/8 bg-white/60 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-cool)]">
              Case against
            </p>
            <div className="mt-4 space-y-4">
              <BulletList items={story.argumentAgainst} />
              <div className="rounded-2xl bg-black/[0.03] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/45">
                  Stress test
                </p>
                <BulletList items={story.stressTestAgainst} />
              </div>
            </div>
          </section>
        </div>

        {!detail ? (
          <div className="flex justify-start">
            <Link
              href={`/story/${story.id}?entry=${entryKey}`}
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-foreground transition-transform hover:-translate-y-0.5"
            >
              Read story detail
            </Link>
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        <SourceList sources={story.sources} />
      </div>
    </article>
  );
}
