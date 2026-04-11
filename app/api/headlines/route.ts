import { NextResponse } from "next/server";

import { getHeadlinePreviews } from "@/lib/digest";

export async function GET() {
  try {
    const previews = await getHeadlinePreviews();
    return NextResponse.json(previews);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to fetch headline previews.",
      },
      { status: 500 },
    );
  }
}
