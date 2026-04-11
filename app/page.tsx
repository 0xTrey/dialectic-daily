import { HomePageClient } from "@/components/HomePageClient";
import { getCurrentDigestEdition } from "@/lib/digest-edition";
import { getDailyDigest } from "@/lib/digest";

export const dynamic = "force-dynamic";

export default async function Home() {
  const currentEdition = getCurrentDigestEdition();
  const envelope = await getDailyDigest({
    limit: 3,
  }).catch(() => null);

  return (
    <div className="page-shell py-10 md:py-14">
      <HomePageClient
        currentCacheKey={currentEdition.cacheKey}
        initialDigest={envelope?.digest ?? null}
        initialGeneratedAt={envelope?.generatedAt ?? null}
        initialAttempted
      />
    </div>
  );
}
