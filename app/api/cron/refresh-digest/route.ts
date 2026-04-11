import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

import { getDigestCacheTag } from "@/lib/cache";
import { getCurrentDigestEdition } from "@/lib/digest-edition";
import { getDailyDigest } from "@/lib/digest";

export const dynamic = "force-dynamic";

function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  return Boolean(secret) && authorization === `Bearer ${secret}`;
}

function isEditionKey(value: string | null): value is "morning" | "midday" | "evening" {
  return value === "morning" || value === "midday" || value === "evening";
}

async function handle(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const force = searchParams.get("force") === "1";
  const requestedDate = searchParams.get("date");
  const requestedEditionKey = searchParams.get("editionKey");
  const currentEdition = getCurrentDigestEdition();
  const targetDate = requestedDate ?? currentEdition.date;
  const targetEditionKey = isEditionKey(requestedEditionKey)
    ? requestedEditionKey
    : currentEdition.editionKey;
  const cacheKey = `${targetDate}:${targetEditionKey}`;

  if (!force && !currentEdition.shouldRefreshNow) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      reason: `Current ${currentEdition.hour}:00 CT window does not require a refresh.`,
      cacheKey: currentEdition.cacheKey,
    });
  }

  if (force) {
    revalidateTag(getDigestCacheTag(cacheKey), { expire: 0 });
  }

  const envelope = await getDailyDigest({
    date: targetDate,
    editionKey: targetEditionKey,
  });

  if (!envelope) {
    return NextResponse.json({
      ok: false,
      refreshed: false,
      forced: force,
      cacheKey,
      date: targetDate,
      editionKey: targetEditionKey,
      storyCount: 0,
      generatedAt: null,
      note:
        "No live digest could be produced for this edition yet. The next request or cron hit will retry automatically.",
    });
  }

  return NextResponse.json({
    ok: true,
    refreshed: true,
    forced: force,
    cacheKey,
    date: targetDate,
    editionKey: targetEditionKey,
    storyCount: envelope?.digest.stories.length ?? 0,
    generatedAt: envelope?.generatedAt ?? null,
  });
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
