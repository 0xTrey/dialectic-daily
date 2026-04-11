const DIGEST_CACHE_TAG_PREFIX = "dialectic-daily:digest";

export function getDigestCacheTag(cacheKey: string) {
  return `${DIGEST_CACHE_TAG_PREFIX}:${cacheKey}`;
}
