"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useState } from "react";

import { StoryCard } from "@/components/StoryCard";
import { listStoredDigests } from "@/lib/local-cache";
import type { StoryDialectic } from "@/types";

type StoryDetailClientProps = {
  storyId: string;
  entryKey: string | null;
  date: string | null;
  initialStory: StoryDialectic | null;
};

export function StoryDetailClient({
  storyId,
  entryKey,
  date,
  initialStory,
}: StoryDetailClientProps) {
  const [story, setStory] = useState<StoryDialectic | null>(initialStory);

  const hydrateFromLocal = useEffectEvent(() => {
    if (initialStory) return;

    const digests = listStoredDigests();
    const matchingDigest = entryKey
      ? digests.find((entry) => entry.cacheKey === entryKey)
      : date
      ? digests.find((entry) => entry.date === date)
      : digests.find((entry) =>
          entry.digest.stories.some((entryStory) => entryStory.id === storyId),
        );
    const matchingStory =
      matchingDigest?.digest.stories.find((entryStory) => entryStory.id === storyId) ??
      null;

    setStory(matchingStory);
  });

  useEffect(() => {
    // Browser-local archive is only available after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    hydrateFromLocal();
  }, []);

  if (!story) {
    return (
      <div className="page-shell py-10 md:py-14">
        <div className="card-panel rounded-[36px] p-8">
          <div className="eyebrow">Story unavailable</div>
          <h1 className="mt-4 font-serif text-4xl text-foreground">
            This story isn’t stored on this device.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-foreground/72">
            Story detail pages are reconstructed from the browser-local archive.
            Generate or reopen the matching digest on this device, then return
            to this URL.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-white"
            >
              Back to today
            </Link>
            <Link
              href="/archive"
              className="rounded-full border border-black/10 bg-white/80 px-5 py-3 text-sm font-semibold text-foreground"
            >
              Open archive
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const storyDate = date ?? new Date(story.generatedAt).toISOString().slice(0, 10);

  return (
    <div className="page-shell py-10 md:py-14">
      <div className="mb-8 flex flex-wrap gap-3 text-sm font-semibold text-foreground/65">
        <Link href="/" className="rounded-full border border-black/10 px-4 py-2">
          Back to today
        </Link>
        <Link
          href="/archive"
          className="rounded-full border border-black/10 px-4 py-2"
        >
          Open archive
        </Link>
      </div>
      <StoryCard story={story} entryKey={entryKey ?? storyDate} detail />
    </div>
  );
}
