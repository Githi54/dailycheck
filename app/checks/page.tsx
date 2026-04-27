import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { Card, Row, Col, Statistic, Table, Tag, Empty } from "antd";
import type { ColumnsType } from "antd/es/table";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

import ChecksTable from "@/features/checks/components/ChecksTable";
import { CheckRow } from "@/types";

export default async function ChecksPage() {
  noStore();

  const [totalRuns, passedRuns, failedRuns, checks] = await Promise.all([
    prisma.accountCheck.count(),
    prisma.accountCheck.count({ where: { status: "PASSED" } }),
    prisma.accountCheck.count({ where: { status: "FAILED" } }),
    prisma.accountCheck.findMany({
      orderBy: { startedAt: "desc" },
      take: 200,
      select: {
        id: true,
        status: true,
        triggeredBy: true,
        startedAt: true,
        finishedAt: true,
        account: { select: { id: true, name: true } },
        _count: { select: { issues: true, logs: true } },
      },
    }),
  ]);

  const tableData: CheckRow[] = checks.map((c) => ({
    id: c.id,
    accountId: c.account.id,
    accountName: c.account.name,
    status: c.status,
    trigger: c.triggeredBy,
    startedAt: c.startedAt,
    finishedAt: c.finishedAt,
    issues: c._count.issues,
    logs: c._count.logs,
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div className="page-head">
        <div className="page-head-left">
          <p className="eyebrow">History</p>
          <h1 className="page-title">Check Runs</h1>
          <p className="page-subtitle">
            Full history of all account-level check executions — triggered manually, by schedule, or via seed.
          </p>
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={8}>
          <Card>
            <Statistic title="Total runs" value={totalRuns} />
          </Card>
        </Col>
        <Col xs={8}>
          <Card>
            <Statistic title="Passed" value={passedRuns} valueStyle={{ color: "var(--success)" }} />
          </Card>
        </Col>
        <Col xs={8}>
          <Card>
            <Statistic
              title="Failed"
              value={failedRuns}
              valueStyle={{ color: failedRuns > 0 ? "var(--danger)" : undefined }}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        {checks.length === 0 ? (
          <Empty description="No check runs yet. Use the 'Run checks now' button on the dashboard." />
        ) : (
          <ChecksTable data={tableData} />
        )}
      </Card>
    </div>
  );
}

