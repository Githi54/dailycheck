"use client";

import { Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import Link from "next/link";

function fmtDate(value: Date | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function fmtDuration(start: Date, end: Date | null) {
  if (!end) return "—";
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

import { CheckRow } from "@/types";

const columns: ColumnsType<CheckRow> = [
  {
    title: "Started",
    dataIndex: "startedAt",
    key: "startedAt",
    render: (d) => fmtDate(d),
    defaultSortOrder: "descend",
    sorter: (a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime(),
    width: 180,
  },
  {
    title: "Account",
    dataIndex: "accountName",
    key: "account",
    render: (name, row) => <Link href={`/accounts/${row.accountId}`}>{name}</Link>,
  },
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
    filters: [
      { text: "Passed", value: "PASSED" },
      { text: "Failed", value: "FAILED" },
      { text: "Running", value: "RUNNING" },
    ],
    onFilter: (value, record) => record.status === value,
    width: 110,
  },
  {
    title: "Trigger",
    dataIndex: "trigger",
    key: "trigger",
    render: (t) => (
      <Tag color={t === "SCHEDULED" ? "processing" : t === "SEED" ? "default" : "geekblue"}>
        {t}
      </Tag>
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
    title: "Finished",
    dataIndex: "finishedAt",
    key: "finishedAt",
    render: (d) => fmtDate(d),
    width: 180,
  },
  {
    title: "Duration",
    key: "duration",
    render: (_, row) => fmtDuration(row.startedAt, row.finishedAt),
    width: 90,
  },
  {
    title: "Issues",
    dataIndex: "issues",
    key: "issues",
    align: "center" as const,
    render: (n) =>
      n > 0 ? <Tag color="error">{n}</Tag> : <span style={{ color: "var(--muted)" }}>0</span>,
    width: 90,
  },
  {
    title: "Logs",
    dataIndex: "logs",
    key: "logs",
    align: "center" as const,
    render: (n) => <span style={{ color: "var(--muted)" }}>{n}</span>,
    width: 75,
  },
];

export default function ChecksTable({ data }: { data: CheckRow[] }) {
  return (
    <Table<CheckRow>
      dataSource={data}
      columns={columns}
      rowKey="id"
      pagination={{ pageSize: 50, showSizeChanger: true }}
      size="middle"
    />
  );
}
