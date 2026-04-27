import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST() {
  await prisma.accountCheck.deleteMany({
    where: { status: "FAILED" }
  });
  return NextResponse.json({ ok: true });
}
