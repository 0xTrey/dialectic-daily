import { NextResponse } from "next/server";

import { getDailyDigest } from "@/lib/digest";
import type { DigestApiResponse } from "@/types";

export async function GET(request: Request) {
  void request;

  try {
    const envelope = await getDailyDigest();

    if (!envelope) {
      const payload: DigestApiResponse = {
        digest: null,
        mode: "unavailable",
        generatedAt: new Date().toISOString(),
        note:
          "Live sources were unavailable for this edition, so no briefing could be produced yet. The server will retry automatically on the next request.",
      };

      return NextResponse.json(payload);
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
