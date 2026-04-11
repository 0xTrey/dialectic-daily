import type { DailyDigest } from "@/types";

export const DIGEST_TIME_ZONE = "America/Chicago";

export const DIGEST_EDITIONS = [
  { key: "morning", label: "Morning edition", hour: 4 },
  { key: "midday", label: "Midday edition", hour: 12 },
  { key: "evening", label: "Evening edition", hour: 16 },
] as const;

export type DigestEditionKey = (typeof DIGEST_EDITIONS)[number]["key"];

type ZonedClock = {
  date: string;
  hour: number;
  minute: number;
};

function zonedClock(now: Date = new Date()): ZonedClock {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DIGEST_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const lookup = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  return {
    date: `${lookup.year}-${lookup.month}-${lookup.day}`,
    hour: Number.parseInt(lookup.hour, 10),
    minute: Number.parseInt(lookup.minute, 10),
  };
}

function previousDate(date: string) {
  const cursor = new Date(`${date}T12:00:00.000Z`);
  cursor.setUTCDate(cursor.getUTCDate() - 1);
  return cursor.toISOString().slice(0, 10);
}

export function buildDigestCacheKey(
  date: string,
  editionKey: DigestEditionKey,
) {
  return `${date}:${editionKey}`;
}

export function parseDigestCacheKey(cacheKey: string) {
  const [date, editionKey] = cacheKey.split(":");

  if (
    !date ||
    !editionKey ||
    !DIGEST_EDITIONS.some((edition) => edition.key === editionKey)
  ) {
    return null;
  }

  return {
    date,
    editionKey: editionKey as DigestEditionKey,
  };
}

export function getEditionLabel(editionKey: DigestEditionKey) {
  return (
    DIGEST_EDITIONS.find((edition) => edition.key === editionKey)?.label ??
    "Daily edition"
  );
}

export function getCurrentDigestEdition(now: Date = new Date()) {
  const { date: currentDate, hour } = zonedClock(now);

  if (hour < DIGEST_EDITIONS[0].hour) {
    const date = previousDate(currentDate);
    return {
      date,
      editionKey: "evening" as const,
      editionLabel: getEditionLabel("evening"),
      cacheKey: buildDigestCacheKey(date, "evening"),
      hour,
      shouldRefreshNow: false,
    };
  }

  const activeEdition =
    [...DIGEST_EDITIONS]
      .reverse()
      .find((edition) => hour >= edition.hour) ?? DIGEST_EDITIONS[0];

  return {
    date: currentDate,
    editionKey: activeEdition.key,
    editionLabel: activeEdition.label,
    cacheKey: buildDigestCacheKey(currentDate, activeEdition.key),
    hour,
    shouldRefreshNow: DIGEST_EDITIONS.some((edition) => edition.hour === hour),
  };
}

export function getDigestCanaryTarget(now: Date = new Date()) {
  const { date, hour, minute } = zonedClock(now);
  const edition = DIGEST_EDITIONS.find((entry) => entry.hour === hour);

  if (!edition) {
    return {
      shouldRunNow: false,
      date,
      hour,
      minute,
      reason: `Current ${hour}:${String(minute).padStart(2, "0")} CT is outside the digest canary windows.`,
    } as const;
  }

  if (minute < 20 || minute >= 30) {
    return {
      shouldRunNow: false,
      date,
      hour,
      minute,
      reason: `Current ${hour}:${String(minute).padStart(2, "0")} CT is outside the 20-29 minute digest canary window.`,
    } as const;
  }

  return {
    shouldRunNow: true,
    date,
    hour,
    minute,
    editionKey: edition.key,
    editionLabel: edition.label,
    cacheKey: buildDigestCacheKey(date, edition.key),
  } as const;
}

export function getDigestCacheKey(digest: DailyDigest) {
  if (digest.cacheKey) {
    return digest.cacheKey;
  }

  if (digest.editionKey) {
    return buildDigestCacheKey(digest.date, digest.editionKey);
  }

  return digest.date;
}
