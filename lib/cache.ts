import type { DigestEnvelope } from "@/types";

declare global {
  var __dialecticDigestCache__: Map<string, DigestEnvelope> | undefined;
}

const digestCache =
  globalThis.__dialecticDigestCache__ ??
  new Map<string, DigestEnvelope>();

globalThis.__dialecticDigestCache__ = digestCache;

export function getCachedDigest(date: string) {
  return digestCache.get(date) ?? null;
}

export function setCachedDigest(cacheKey: string, envelope: DigestEnvelope) {
  digestCache.set(cacheKey, envelope);
}
