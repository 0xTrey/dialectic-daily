import { NextResponse } from "next/server";

import { getCurrentDigestEdition } from "@/lib/digest-edition";
import { getDailyDigest } from "@/lib/digest";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!secret || authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const edition = getCurrentDigestEdition();

  if (!edition.shouldRefreshNow) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      reason: `Current ${edition.hour}:00 CT window does not require a refresh.`,
      cacheKey: edition.cacheKey,
    });
  }

  const envelope = await getDailyDigest({
    date: edition.date,
    editionKey: edition.editionKey,
    forceRefresh: true,
  });

  return NextResponse.json({
    ok: true,
    refreshed: true,
    cacheKey: edition.cacheKey,
    date: edition.date,
    editionKey: edition.editionKey,
    storyCount: envelope?.digest.stories.length ?? 0,
    generatedAt: envelope?.generatedAt ?? null,
  });
}
