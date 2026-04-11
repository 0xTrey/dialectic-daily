import { StoryDetailClient } from "@/components/StoryDetailClient";
import { getCurrentDigestEdition, parseDigestCacheKey } from "@/lib/digest-edition";
import { getDailyDigest } from "@/lib/digest";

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
  const currentEdition = getCurrentDigestEdition();
  const parsedEntry = entryValue ? parseDigestCacheKey(entryValue) : null;
  const shouldLoadCurrentEdition =
    (parsedEntry &&
      parsedEntry.date === currentEdition.date &&
      parsedEntry.editionKey === currentEdition.editionKey) ||
    (!parsedEntry && dateValue === currentEdition.date);
  const envelope = shouldLoadCurrentEdition
    ? parsedEntry
      ? await getDailyDigest({
          date: parsedEntry.date,
          editionKey: parsedEntry.editionKey,
        })
      : dateValue
        ? await getDailyDigest({
            date: dateValue,
          })
        : null
    : null;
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
