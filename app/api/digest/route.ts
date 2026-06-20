import { NextResponse } from "next/server";

const payload = {
  ok: false,
  offline: true,
  message:
    "Dialectic Daily is offline. Automated digest generation and research endpoints are disabled.",
};

export async function GET() {
  return NextResponse.json(payload, { status: 410 });
}

export async function POST() {
  return NextResponse.json(payload, { status: 410 });
}
