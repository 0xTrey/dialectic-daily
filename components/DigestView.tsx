import { Fragment } from "react";

import { AdSlot } from "@/components/AdSlot";
import { StoryCard } from "@/components/StoryCard";
import { getDigestCacheKey } from "@/lib/digest-edition";
import type { DailyDigest } from "@/types";

type DigestViewProps = {
  digest: DailyDigest;
};

const sidebarSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR;
const midSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_MID;

function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00.000Z`);

  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function DigestView({ digest }: DigestViewProps) {
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Today&apos;s digest</div>
            <h2 className="mt-3 font-serif text-4xl text-foreground md:text-5xl">
              {formatDate(digest.date)}
            </h2>
            {digest.editionLabel ? (
              <p className="mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-foreground/45">
                {digest.editionLabel}
              </p>
            ) : null}
          </div>
          <p className="max-w-md text-sm leading-6 text-foreground/65">
            Each brief is laid out as a side-by-side case for / case against
            read, then closed with a synthesis that says when the evidence is
            lopsided.
          </p>
        </div>

        {digest.stories.map((story, index) => (
          <Fragment key={story.id}>
            <StoryCard story={story} entryKey={getDigestCacheKey(digest)} />
            {index === 0 ? (
              <AdSlot
                slot={midSlot}
                label="In-content display"
                className="min-h-[150px]"
              />
            ) : null}
          </Fragment>
        ))}
      </div>

      <aside className="space-y-6 xl:sticky xl:top-24 xl:self-start">
        <div className="card-panel rounded-[28px] p-6">
          <div className="eyebrow">Confidence guide</div>
          <p className="mt-4 text-sm leading-7 text-foreground/76">
            High means the evidence stack is broad and internally consistent.
            Medium means the shape of the story is visible but still moving.
            Low means the evidence is too thin, too contested, or too early to
            lean on hard.
          </p>
        </div>
        <AdSlot
          slot={sidebarSlot}
          label="Sidebar display"
          className="min-h-[320px]"
        />
      </aside>
    </div>
  );
}
