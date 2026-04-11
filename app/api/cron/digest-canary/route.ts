import { NextResponse } from "next/server";

import { runDigestCanary } from "@/lib/digest-canary";

export const dynamic = "force-dynamic";

function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  return Boolean(secret) && authorization === `Bearer ${secret}`;
}

async function handle(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const notify = searchParams.get("notify") !== "0";
  const result = await runDigestCanary({ notify });

  return NextResponse.json(result, {
    status: result.ok ? 200 : 500,
  });
}

export async function GET(request: Request) {
  return handle(request);
}
