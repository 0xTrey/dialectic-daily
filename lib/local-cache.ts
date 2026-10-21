import { getDigestCacheKey } from "@/lib/digest-edition";
import type { DailyDigest } from "@/types";

const STORAGE_KEY = "dialectic-daily:archive:v1";
const LEGACY_STORAGE_KEYS = [
  "dialectic-digest:archive:v2",
  "dialectic-digest:archive:v1",
];

export type StoredDigest = {
  cacheKey: string;
  date: string;
  digest: DailyDigest;
  generatedAt: string;
};

function hasWindow() {
  return typeof window !== "undefined";
}

function readStore(): Record<string, StoredDigest> {
  if (!hasWindow()) return {};

  const raw =
    window.localStorage.getItem(STORAGE_KEY) ??
    LEGACY_STORAGE_KEYS.map((key) => window.localStorage.getItem(key)).find(
      Boolean,
    );
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw) as Record<
      string,
      Partial<StoredDigest> & { digest?: DailyDigest }
    >;

    return Object.values(parsed).reduce<Record<string, StoredDigest>>(
      (store, entry) => {
        if (!entry.digest || !entry.date || !entry.generatedAt) {
          return store;
        }

        const cacheKey = entry.cacheKey ?? getDigestCacheKey(entry.digest);
        store[cacheKey] = {
          cacheKey,
          date: entry.date,
          digest: entry.digest,
          generatedAt: entry.generatedAt,
        };
        return store;
      },
      {},
    );
  } catch {
    return {};
  }
}

function writeStore(value: Record<string, StoredDigest>) {
  if (!hasWindow()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
}

export function saveStoredDigest(entry: StoredDigest) {
  const archive = readStore();
  archive[entry.cacheKey] = entry;
  writeStore(archive);
}

export function getStoredDigest(cacheKey: string) {
  const archive = readStore();
  return archive[cacheKey] ?? null;
}

export function listStoredDigests() {
  return Object.values(readStore()).sort((left, right) =>
    right.generatedAt.localeCompare(left.generatedAt),
  );
}

export function clearStoredDigests() {
  if (!hasWindow()) return;
  window.localStorage.removeItem(STORAGE_KEY);
  LEGACY_STORAGE_KEYS.forEach((key) => window.localStorage.removeItem(key));
}
