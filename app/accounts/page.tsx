import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { Card, Table, Tag, Empty } from "antd";
import type { ColumnsType } from "antd/es/table";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function fmtDate(value: Date | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

import AccountsListTable from "@/features/accounts/components/AccountsListTable";
import { AccountsListRow as AccountRow } from "@/types";

export default async function AccountsPage() {
  noStore();

  const accounts = await prisma.account.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      status: true,
      externalId: true,
      _count: { select: { campaigns: true, issues: true } },
      checks: {
        orderBy: { startedAt: "desc" },
        take: 1,
        select: { status: true, finishedAt: true },
      },
    },
  });

  const tableData: AccountRow[] = accounts.map((a) => ({
    id: a.id,
    name: a.name,
    status: a.status,
    externalId: a.externalId,
    campaigns: a._count.campaigns,
    issues: a._count.issues,
    latestCheckStatus: a.checks[0]?.status ?? null,
    latestCheckDate: a.checks[0]?.finishedAt ?? null,
  }));


  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div className="page-head">
        <div className="page-head-left">
          <p className="eyebrow">Directory</p>
          <h1 className="page-title">Accounts</h1>
          <p className="page-subtitle">
            All monitored Google Ads accounts. Click an account to view campaigns, issues, and check history.
          </p>
        </div>
      </div>

      <Card>
        {accounts.length === 0 ? (
          <Empty description="No accounts seeded yet. Run db:seed to import CSV data." />
        ) : (
          <AccountsListTable data={tableData} />
        )}
      </Card>
    </div>
  );
}
