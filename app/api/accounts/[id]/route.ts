import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const account = await prisma.account.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        status: true,
        externalId: true,
        csvSource: true,
        createdAt: true,
        updatedAt: true,
        campaigns: {
          orderBy: { name: "asc" },
          select: {
            id: true,
            name: true,
            status: true,
            externalId: true,
            stats: {
              orderBy: { detectedAt: "desc" },
              take: 1,
              select: {
                detectedAt: true,
                cost: true,
                impressions: true,
                clicks: true,
                conversions: true,
                last7Impressions: true,
                prev7Impressions: true,
                last7Clicks: true,
                prev7Clicks: true,
                last7Cost: true,
                prev7Cost: true,
                last7Conversions: true,
                prev7Conversions: true,
              },
            },
          },
        },
        checks: {
          orderBy: { startedAt: "desc" },
          take: 5,
          select: {
            id: true,
            status: true,
            triggeredBy: true,
            startedAt: true,
            finishedAt: true,
            summary: true,
          },
        },
        issues: {
          orderBy: { detectedAt: "desc" },
          take: 50,
          select: {
            id: true,
            rule: true,
            severity: true,
            message: true,
            currentValue: true,
            previousValue: true,
            detectedAt: true,
            campaign: { select: { id: true, name: true } },
            accountCheck: { select: { triggeredBy: true } },
          },
        },
        logs: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            level: true,
            message: true,
            meta: true,
            createdAt: true,
          },
        },
        stats: {
          where: { campaignId: null },
          orderBy: { detectedAt: "desc" },
          take: 1,
          select: {
            detectedAt: true,
            cost: true,
            impressions: true,
            clicks: true,
            conversions: true,
          },
        },
      },
    });

    if (!account) {
      return NextResponse.json({ ok: false, error: "Account not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, account });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
