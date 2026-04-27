import { CheckTrigger } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { runCheckService } from "@/modules/check/checkService";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const trigger =
      body?.trigger === CheckTrigger.SCHEDULED || body?.trigger === "SCHEDULED"
        ? CheckTrigger.SCHEDULED
        : CheckTrigger.MANUAL;

    const result = await runCheckService(trigger);

    return NextResponse.json({ ok: true, result }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[run-checks] error:", message);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
