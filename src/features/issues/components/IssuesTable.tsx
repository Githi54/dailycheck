"use client";

import { Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import Link from "next/link";

function fmtDate(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

import { IssueRow } from "@/types";
import LongTextCell from "@/components/LongTextCell";

const columns: ColumnsType<IssueRow> = [
  {
    title: "Date",
    dataIndex: "detectedAt",
    key: "date",
    render: (d) => fmtDate(d),
    sorter: (a, b) => new Date(a.detectedAt).getTime() - new Date(b.detectedAt).getTime(),
    defaultSortOrder: "descend",
    width: 160,
  },
  {
    title: "Account",
    dataIndex: "accountName",
    key: "account",
    render: (name, row) => <Link href={`/accounts/${row.accountId}`}>{name}</Link>,
  },
  {
    title: "Campaign",
    dataIndex: "campaignName",
    key: "campaign",
  },
  {
    title: "Rule",
    dataIndex: "rule",
    key: "rule",
    render: (rule) => <code style={{ fontSize: "0.82rem" }}>{rule}</code>,
    filters: [
      { text: "CTR_DECREASE", value: "CTR_DECREASE" },
      { text: "IMPRESSIONS_DECREASE", value: "IMPRESSIONS_DECREASE" },
      { text: "CPC_INCREASE", value: "CPC_INCREASE" },
      { text: "CONVERSIONS_DECREASE", value: "CONVERSIONS_DECREASE" },
      { text: "COST_PER_CONVERSION_INCREASE", value: "COST_PER_CONVERSION_INCREASE" },
    ],
    onFilter: (value, record) => record.rule === value,
  },
  {
    title: "Severity",
    dataIndex: "severity",
    key: "severity",
    render: (s) => (
      <Tag color={s === "HIGH" ? "error" : s === "MEDIUM" ? "warning" : "default"}>{s}</Tag>
    ),
    filters: [
      { text: "High", value: "HIGH" },
      { text: "Medium", value: "MEDIUM" },
      { text: "Low", value: "LOW" },
    ],
    onFilter: (value, record) => record.severity === value,
    width: 110,
  },
  {
    title: "Trigger",
    dataIndex: "trigger",
    key: "trigger",
    render: (t) => (
      <Tag color={t === "SCHEDULED" ? "processing" : "default"}>{t}</Tag>
    ),
    filters: [
      { text: "Manual", value: "MANUAL" },
      { text: "Scheduled", value: "SCHEDULED" },
      { text: "Seed", value: "SEED" },
    ],
    onFilter: (value, record) => record.trigger === value,
    width: 120,
  },
  {
    title: "Last (current)",
    dataIndex: "currentValue",
    key: "last",
    render: (v) => v == null ? "—" : Number(v).toFixed(4),
    align: "right" as const,
    width: 120,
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
          account: row.accountName,
          campaign: row.campaignName,
          currentValue: row.currentValue,
          previousValue: row.previousValue,
        }}
      />
    ),
  },
];

export default function IssuesTable({ data }: { data: IssueRow[] }) {
  return (
    <Table<IssueRow>
      dataSource={data}
      columns={columns}
      rowKey="id"
      pagination={{ pageSize: 50, showSizeChanger: true }}
      size="middle"
      scroll={{ x: 1200 }}
    />
  );
}
