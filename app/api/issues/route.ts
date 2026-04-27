import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Number(searchParams.get("limit") ?? "100"), 500);
    const accountId = searchParams.get("accountId") ?? undefined;

    const issues = await prisma.issue.findMany({
      where: accountId ? { accountId } : undefined,
      orderBy: { detectedAt: "desc" },
      take: limit,
      select: {
        id: true,
        rule: true,
        severity: true,
        message: true,
        currentValue: true,
        previousValue: true,
        detectedAt: true,
        account: { select: { id: true, name: true } },
        campaign: { select: { id: true, name: true } },
        accountCheck: { select: { id: true, triggeredBy: true } },
      },
    });

    return NextResponse.json({ ok: true, issues, total: issues.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
