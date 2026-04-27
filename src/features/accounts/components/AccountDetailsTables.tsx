"use client";

import { Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";

function fmtDate(value: Date | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

import { AccountIssueRow, AccountCheckRow } from "@/types";
import LongTextCell from "@/components/LongTextCell";

export const issueColumns: ColumnsType<AccountIssueRow> = [
  {
    title: "Campaign",
    dataIndex: "campaignName",
    key: "campaign",
  },
  {
    title: "Rule",
    dataIndex: "rule",
    key: "rule",
    render: (r) => <code style={{ fontSize: "0.82rem" }}>{r}</code>,
  },
  {
    title: "Severity",
    dataIndex: "severity",
    key: "severity",
    render: (s) => (
      <Tag color={s === "HIGH" ? "error" : s === "MEDIUM" ? "warning" : "default"}>{s}</Tag>
    ),
    width: 110,
  },
  {
    title: "Trigger",
    dataIndex: "trigger",
    key: "trigger",
    render: (t) => (
      <Tag color={t === "SCHEDULED" ? "processing" : "default"}>{t}</Tag>
    ),
    width: 120,
  },
  {
    title: "Last",
    dataIndex: "currentValue",
    key: "last",
    render: (v) => v == null ? "—" : Number(v).toFixed(4),
    align: "right" as const,
    width: 100,
  },
  {
    title: "Prev",
    dataIndex: "previousValue",
    key: "prev",
    render: (v) => v == null ? "—" : Number(v).toFixed(4),
    align: "right" as const,
    width: 100,
  },
  {
    title: "Date",
    dataIndex: "detectedAt",
    key: "date",
    render: (d) => fmtDate(d),
    width: 160,
  },
  {
    title: "Message",
    dataIndex: "message",
    key: "message",
    render: (message: string, row) => (
      <LongTextCell
        title="Issue message"
        text={message}
        meta={{
          rule: row.rule,
          severity: row.severity,
          campaign: row.campaignName,
          currentValue: row.currentValue,
          previousValue: row.previousValue,
          detectedAt: row.detectedAt,
        }}
      />
    ),
  },
];


export const checkColumns: ColumnsType<AccountCheckRow> = [
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    render: (s) => (
      <Tag
        color={s === "PASSED" ? "success" : s === "FAILED" ? "error" : "processing"}
      >
        {s}
      </Tag>
    ),
    width: 110,
  },
  {
    title: "Trigger",
    dataIndex: "trigger",
    key: "trigger",
    render: (t) => <Tag color={t === "SCHEDULED" ? "processing" : "default"}>{t}</Tag>,
    width: 120,
  },
  {
    title: "Started",
    dataIndex: "startedAt",
    key: "started",
    render: (d) => fmtDate(d),
    width: 180,
  },
  {
    title: "Finished",
    dataIndex: "finishedAt",
    key: "finished",
    render: (d) => fmtDate(d),
    width: 180,
  },
];

export function AccountIssuesTable({ data }: { data: AccountIssueRow[] }) {
  return (
    <Table<AccountIssueRow>
      dataSource={data}
      columns={issueColumns}
      rowKey="id"
      pagination={{ pageSize: 20 }}
      size="middle"
      scroll={{ x: 900 }}
    />
  );
}

export function AccountChecksTable({ data }: { data: AccountCheckRow[] }) {
  return (
    <Table<AccountCheckRow>
      dataSource={data}
      columns={checkColumns}
      rowKey="id"
      pagination={false}
      size="middle"
    />
  );
}
