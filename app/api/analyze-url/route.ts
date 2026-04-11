import { NextResponse } from "next/server";

import { AnalyzeUrlInputSchema } from "@/lib/schema";
import { analyzeUrl } from "@/lib/url-analysis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const input = AnalyzeUrlInputSchema.parse(await request.json());
    const result = await analyzeUrl(input.url);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to analyze the pasted URL.",
      },
      { status: 400 },
    );
  }
}
