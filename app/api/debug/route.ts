import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const latestChecks = await prisma.accountCheck.findMany({
    orderBy: { startedAt: 'desc' },
    take: 10
  });
  return NextResponse.json(latestChecks);
}
