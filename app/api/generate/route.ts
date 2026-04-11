import { NextResponse } from "next/server";

import { buildStoryCluster } from "@/lib/articles";
import { generateDialecticBrief } from "@/lib/llm";
import { GenerateStoryInputSchema } from "@/lib/schema";

export async function POST(request: Request) {
  try {
    const input = GenerateStoryInputSchema.parse(await request.json());
    const result = await generateDialecticBrief(
      buildStoryCluster({
        title: input.title,
        topic: input.topic,
        sources: input.sources,
      }),
    );

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to generate a story brief.",
      },
      { status: 400 },
    );
  }
}
