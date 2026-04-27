import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { Row, Col, Card, Statistic, Table, Tag, Empty } from "antd";
import type { ColumnsType } from "antd/es/table";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

import DashboardAccountsTable from "@/features/dashboard/components/DashboardAccountsTable";
import { DashboardAccountRow as AccountRow } from "@/types";

function fmtDate(value: Date | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}


export default async function DashboardPage() {
  noStore();

  const [totalAccounts, passedChecks, failedChecks, issuesCount, lastCheck, accounts] =
    await Promise.all([
      prisma.account.count(),
      prisma.accountCheck.count({ where: { status: "PASSED" } }),
      prisma.accountCheck.count({ where: { status: "FAILED" } }),
      prisma.issue.count(),
      prisma.accountCheck.findFirst({
        orderBy: { startedAt: "desc" },
        select: { finishedAt: true, startedAt: true },
      }),
      prisma.account.findMany({
        orderBy: { name: "asc" },
        take: 20,
        select: {
          id: true,
          name: true,
          status: true,
          _count: { select: { campaigns: true, issues: true } },
          checks: {
            orderBy: { startedAt: "desc" },
            take: 1,
            select: { status: true, finishedAt: true },
          },
        },
      }),
    ]);

  const tableData: AccountRow[] = accounts.map((a) => ({
    id: a.id,
    name: a.name,
    status: a.status,
    campaigns: a._count.campaigns,
    issues: a._count.issues,
    latestCheck: a.checks[0] ?? null,
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Page header */}
      <div className="page-head">
        <div className="page-head-left">
          <p className="eyebrow">Overview</p>
          <h1 className="page-title">DailyCheck</h1>
          <p className="page-subtitle">
            Automated Google Ads monitoring — ingests CSV stats, runs daily
            campaign checks, and persists issues to MySQL.
          </p>
        </div>
        <div className="page-head-actions">
          <Link href="/issues">
            <Tag color="default" style={{ cursor: "pointer", padding: "6px 14px", fontSize: "0.88rem" }}>
              View issues
            </Tag>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic title="Total accounts" value={totalAccounts} />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic
              title="Passed checks"
              value={passedChecks}
              valueStyle={{ color: "var(--success)" }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic
              title="Failed checks"
              value={failedChecks}
              valueStyle={{ color: failedChecks > 0 ? "var(--danger)" : undefined }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic
              title="Active issues"
              value={issuesCount}
              valueStyle={{ color: issuesCount > 0 ? "var(--warning)" : undefined }}
            />
          </Card>
        </Col>
      </Row>

      {/* Last check banner */}
      {lastCheck && (
        <Card size="small" style={{ opacity: 0.85 }}>
          <span style={{ color: "var(--muted)", fontSize: "0.88rem" }}>
            Last check completed:{" "}
          </span>
          <strong>{fmtDate(lastCheck.finishedAt ?? lastCheck.startedAt)}</strong>
        </Card>
      )}

      {/* Accounts table */}
      <Card title="Accounts">
        {accounts.length === 0 ? (
          <Empty description="No accounts seeded yet" />
        ) : (
          <DashboardAccountsTable data={tableData} />
        )}
      </Card>
    </div>
  );
}
