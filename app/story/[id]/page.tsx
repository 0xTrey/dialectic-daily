import { StoryDetailClient } from "@/components/StoryDetailClient";
import { getCachedDigest } from "@/lib/cache";
import { getDailyDigest } from "@/lib/digest";
import { parseDigestCacheKey } from "@/lib/digest-edition";

type StoryPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ date?: string | string[]; entry?: string | string[] }>;
};

export default async function StoryPage({
  params,
  searchParams,
}: StoryPageProps) {
  const { id } = await params;
  const resolvedSearchParams = await searchParams;
  const entryValue = Array.isArray(resolvedSearchParams.entry)
    ? resolvedSearchParams.entry[0]
    : resolvedSearchParams.entry ?? null;
  const dateValue = Array.isArray(resolvedSearchParams.date)
    ? resolvedSearchParams.date[0]
    : resolvedSearchParams.date ?? null;
  const cached = entryValue
    ? getCachedDigest(entryValue)
    : dateValue
    ? getCachedDigest(dateValue)
      : null;
  const parsedEntry = entryValue ? parseDigestCacheKey(entryValue) : null;
  const envelope =
    cached ??
    (parsedEntry
      ? await getDailyDigest({
          date: parsedEntry.date,
          editionKey: parsedEntry.editionKey,
        })
      : dateValue
        ? await getDailyDigest({
            date: dateValue,
          })
        : null);
  const initialStory =
    envelope?.digest.stories.find((story) => story.id === id) ?? null;

  return (
    <StoryDetailClient
      storyId={id}
      entryKey={entryValue}
      date={dateValue}
      initialStory={initialStory}
    />
  );
}
