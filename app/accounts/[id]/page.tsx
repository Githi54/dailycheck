import Link from "next/link";
import { notFound } from "next/navigation";
import { unstable_noStore as noStore } from "next/cache";
import { Card, Row, Col, Statistic, Tag, Table, Tabs, Collapse, Empty } from "antd";
import type { ColumnsType } from "antd/es/table";
import { prisma } from "@/lib/prisma";

import { AccountIssuesTable, AccountChecksTable } from "@/features/accounts/components/AccountDetailsTables";
import { AccountIssueRow, AccountCheckRow } from "@/types";

export const dynamic = "force-dynamic";

function fmtDate(value: Date | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}


function fmtNum(v: number | null | undefined) {
  if (v == null) return "n/a";
  return Number(v).toLocaleString();
}

export default async function AccountPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  noStore();

  const { id } = await params;

  const account = await prisma.account.findUnique({
    where: { id },
    include: {
      campaigns: {
        orderBy: { name: "asc" },
        include: {
          stats: {
            orderBy: { detectedAt: "desc" },
            take: 1,
          },
        },
      },
      stats: {
        where: { campaignId: null },
        orderBy: { detectedAt: "desc" },
        take: 1,
      },
      checks: {
        orderBy: { startedAt: "desc" },
        take: 10,
      },
      issues: {
        orderBy: { detectedAt: "desc" },
        include: {
          campaign: { select: { id: true, name: true } },
          accountCheck: { select: { triggeredBy: true } },
        },
      },
      logs: {
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  if (!account) notFound();

  const latestCheck = account.checks[0];
  const latestLog = account.logs[0];
  const latestStats = account.stats[0];

  const issueRows: AccountIssueRow[] = account.issues.map((i) => ({
    id: i.id,
    rule: i.rule,
    severity: i.severity,
    trigger: i.accountCheck.triggeredBy,
    message: i.message,
    currentValue: i.currentValue,
    previousValue: i.previousValue,
    detectedAt: i.detectedAt,
    campaignName: i.campaign.name,
  }));

  const checkRows: AccountCheckRow[] = account.checks.map((c) => ({
    id: c.id,
    status: c.status,
    trigger: c.triggeredBy,
    startedAt: c.startedAt,
    finishedAt: c.finishedAt,
  }));


  const tabItems = [
    {
      key: "overview",
      label: "Overview",
      children: (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Metrics */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Account status"
                  value={account.status}
                  valueStyle={{
                    color: account.status === "ACTIVE" ? "var(--success)" : "var(--warning)",
                    fontSize: "1.4rem",
                  }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic title="Campaigns" value={account.campaigns.length} />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Issues"
                  value={account.issues.length}
                  valueStyle={{ color: account.issues.length > 0 ? "var(--danger)" : undefined }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <div className="ant-statistic">
                  <div className="ant-statistic-title">Last check</div>
                  <div className="ant-statistic-content" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 42 }}>
                    <Tag 
                      color={
                        latestCheck?.status === "PASSED" ? "success" : 
                        latestCheck?.status === "FAILED" ? "error" : "default"
                      }
                      style={{ fontSize: '0.9rem', padding: '4px 12px' }}
                    >
                      {latestCheck?.status ?? "UNKNOWN"}
                    </Tag>
                  </div>
                </div>
                <div style={{ color: "var(--muted)", fontSize: "0.82rem", marginTop: 8 }}>
                  {fmtDate(latestCheck?.finishedAt ?? latestCheck?.startedAt)}
                </div>
              </Card>
            </Col>
          </Row>

          {/* Account-level stats */}
          {latestStats && (
            <Card title="Latest account snapshot" size="small">
              <Row gutter={[12, 12]}>
                {[
                  { label: "Cost", value: latestStats.cost != null ? `$${Number(latestStats.cost).toFixed(2)}` : "n/a" },
                  { label: "Impressions", value: fmtNum(latestStats.impressions) },
                  { label: "Clicks", value: fmtNum(latestStats.clicks) },
                  { label: "Conversions", value: fmtNum(latestStats.conversions) },
                ].map((m) => (
                  <Col key={m.label} xs={12} md={6}>
                    <Statistic title={m.label} value={m.value} />
                  </Col>
                ))}
              </Row>
              <div style={{ color: "var(--muted)", fontSize: "0.82rem", marginTop: 8 }}>
                Snapshot: {fmtDate(latestStats.detectedAt)}
              </div>
            </Card>
          )}

          {/* Latest log */}
          {latestLog && (
            <Card title="Last log entry" size="small">
              <div style={{ display: "flex", gap: 8, alignItems: "baseline", marginBottom: 6 }}>
                <Tag
                  color={
                    latestLog.level === "ERROR"
                      ? "error"
                      : latestLog.level === "WARN"
                        ? "warning"
                        : "success"
                  }
                >
                  {latestLog.level}
                </Tag>
                <span style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                  {fmtDate(latestLog.createdAt)}
                </span>
              </div>
              <div>{latestLog.message}</div>
            </Card>
          )}

          {/* Campaign snapshots */}
          <Card title="Campaign snapshots">
            {account.campaigns.length === 0 ? (
              <Empty description="No campaigns linked" />
            ) : (
              <Collapse
                ghost
                items={account.campaigns.map((campaign) => {
                  const cs = campaign.stats[0];
                  return {
                    key: campaign.id,
                    label: (
                      <span>
                        <strong>{campaign.name}</strong>
                        {" "}
                        <Tag color={campaign.status === "ACTIVE" ? "success" : "warning"}>
                          {campaign.status}
                        </Tag>
                      </span>
                    ),
                    children: cs ? (
                      <Row gutter={[12, 8]}>
                        {[
                          { label: "Last 7 impressions", cur: cs.last7Impressions, prev: cs.prev7Impressions },
                          { label: "Last 7 clicks", cur: cs.last7Clicks, prev: cs.prev7Clicks },
                          { label: "Last 7 conversions", cur: cs.last7Conversions, prev: cs.prev7Conversions },
                        ].map((m) => (
                          <Col key={m.label} xs={24} sm={8}>
                            <div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>{m.label}</div>
                            <div>
                              <strong>{fmtNum(m.cur)}</strong>
                              {" "}
                              <span style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                                vs {fmtNum(m.prev)}
                              </span>
                            </div>
                          </Col>
                        ))}
                        <Col xs={24}>
                          <div style={{ color: "var(--muted)", fontSize: "0.8rem", marginTop: 4 }}>
                            Snapshot: {fmtDate(cs.detectedAt)}
                          </div>
                        </Col>
                      </Row>
                    ) : (
                      <Empty description="No stats imported yet" />
                    ),
                  };
                })}
              />
            )}
          </Card>
        </div>
      ),
    },
    {
      key: "issues",
      label: `Issues (${account.issues.length})`,
      children: (
        <Card>
          {issueRows.length === 0 ? (
            <Empty description="No issues detected for this account" />
          ) : (
            <AccountIssuesTable data={issueRows} />
          )}
        </Card>
      ),
    },
    {
      key: "checks",
      label: `Check runs (${account.checks.length})`,
      children: (
        <Card>
          <AccountChecksTable data={checkRows} />
        </Card>
      ),
    },
    {
      key: "logs",
      label: `Logs (${account.logs.length})`,
      children: (
        <Card>
          {account.logs.length === 0 ? (
            <Empty description="No logs yet" />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {account.logs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    padding: "12px 16px",
                    border: "1px solid var(--panel-border)",
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.02)",
                  }}
                >
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                    <Tag
                      color={
                        log.level === "ERROR"
                          ? "error"
                          : log.level === "WARN"
                            ? "warning"
                            : "success"
                      }
                    >
                      {log.level}
                    </Tag>
                    <span style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
                      {fmtDate(log.createdAt)}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.9rem" }}>{log.message}</div>
                  {log.meta && (
                    <pre style={{ marginTop: 6, fontSize: "0.8rem" }}>
                      {JSON.stringify(log.meta, null, 2)}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      ),
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div className="page-head">
        <div className="page-head-left">
          <p className="eyebrow">Account detail</p>
          <h1 className="page-title">{account.name}</h1>
          <p className="page-subtitle">
            External ID: <code>{account.externalId}</code>{" "}
            {account.csvSource && (
              <span style={{ marginLeft: 8, color: "var(--muted)" }}>
                · Source: {account.csvSource}
              </span>
            )}
          </p>
        </div>
        <div className="page-head-actions">
          <Link href="/accounts">
            <Tag color="default" style={{ cursor: "pointer", padding: "6px 14px", fontSize: "0.88rem" }}>
              ← Accounts
            </Tag>
          </Link>
        </div>
      </div>

      <Tabs items={tabItems} defaultActiveKey="overview" />
    </div>
  );
}
