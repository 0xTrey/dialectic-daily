import { NextResponse } from "next/server";

import { getDailyDigest } from "@/lib/digest";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const refresh = searchParams.get("refresh") === "1";
  const cachedOnly = searchParams.get("cachedOnly") === "1";

  try {
    const envelope = await getDailyDigest({
      forceRefresh: refresh,
      cachedOnly,
    });

    if (!envelope) {
      return NextResponse.json({
        digest: null,
        mode: "cache",
        generatedAt: new Date().toISOString(),
        note: "No digest has been generated on the server for today yet.",
      });
    }

    return NextResponse.json(envelope);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to generate the daily digest.",
      },
      { status: 500 },
    );
  }
}
