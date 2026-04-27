import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { Card, Table, Tag, Empty } from "antd";
import type { ColumnsType } from "antd/es/table";
import { prisma } from "@/lib/prisma";

import IssuesTable from "@/features/issues/components/IssuesTable";
import { IssueRow } from "@/types";

export const dynamic = "force-dynamic";

export default async function IssuesPage() {
  noStore();

  const issues = await prisma.issue.findMany({
    orderBy: { detectedAt: "desc" },
    take: 100,
    include: {
      account: { select: { id: true, name: true } },
      campaign: { select: { id: true, name: true } },
      accountCheck: { select: { triggeredBy: true } },
    },
  });

  const tableData: IssueRow[] = issues.map((issue) => ({
    id: issue.id,
    detectedAt: issue.detectedAt,
    accountId: issue.account.id,
    accountName: issue.account.name,
    campaignName: issue.campaign.name,
    rule: issue.rule,
    severity: issue.severity,
    trigger: issue.accountCheck.triggeredBy,
    message: issue.message,
    currentValue: issue.currentValue,
    previousValue: issue.previousValue,
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div className="page-head">
        <div className="page-head-left">
          <p className="eyebrow">Results</p>
          <h1 className="page-title">Issues</h1>
          <p className="page-subtitle">
            All detected campaign issues, sorted by date. Filter by rule, severity, or trigger type.
          </p>
        </div>
        <div className="page-head-actions">
          <Link href="/">
            <Tag color="default" style={{ cursor: "pointer", padding: "6px 14px", fontSize: "0.88rem" }}>
              ← Dashboard
            </Tag>
          </Link>
        </div>
      </div>

      <Card>
        {issues.length === 0 ? (
          <Empty description="No issues recorded yet. Run checks to detect issues." />
        ) : (
          <IssuesTable data={tableData} />
        )}
      </Card>
    </div>
  );
}

