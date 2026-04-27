import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Number(searchParams.get("limit") ?? "20"), 100);

    const checks = await prisma.accountCheck.findMany({
      orderBy: { startedAt: "desc" },
      take: limit,
      select: {
        id: true,
        status: true,
        triggeredBy: true,
        startedAt: true,
        finishedAt: true,
        summary: true,
        account: { select: { id: true, name: true } },
        _count: { select: { issues: true, logs: true } },
      },
    });

    return NextResponse.json({ ok: true, checks, total: checks.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
