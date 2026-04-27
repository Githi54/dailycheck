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

import { DashboardAccountRow as AccountRow } from "@/types";

const columns: ColumnsType<AccountRow> = [
  {
    title: "Account",
    dataIndex: "name",
    key: "name",
    render: (name, row) => <Link href={`/accounts/${row.id}`}>{name}</Link>,
  },
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    render: (s) => (
      <Tag color={s === "ACTIVE" ? "success" : "warning"}>{s}</Tag>
    ),
  },
  {
    title: "Campaigns",
    dataIndex: "campaigns",
    key: "campaigns",
    align: "center" as const,
  },
  {
    title: "Issues",
    dataIndex: "issues",
    key: "issues",
    align: "center" as const,
    render: (n) => (n > 0 ? <Tag color="error">{n}</Tag> : <span style={{ color: "var(--muted)" }}>0</span>),
  },
  {
    title: "Last check",
    key: "lastCheck",
    render: (_, row) => {
      if (!row.latestCheck) return <span style={{ color: "var(--muted)" }}>—</span>;
      const color =
        row.latestCheck.status === "PASSED"
          ? "success"
          : row.latestCheck.status === "FAILED"
            ? "error"
            : "processing";
      const dateLabel = row.latestCheck.finishedAt ? fmtDate(row.latestCheck.finishedAt) : null;
      return (
        <span>
          <Tag color={color}>{row.latestCheck.status}</Tag>
          {dateLabel && (
            <>
              <br />
              <small style={{ color: "var(--muted)" }}>{dateLabel}</small>
            </>
          )}
        </span>
      );
    },
  },
];

export default function DashboardAccountsTable({ data }: { data: AccountRow[] }) {
  return (
    <Table<AccountRow>
      dataSource={data}
      columns={columns}
      rowKey="id"
      pagination={false}
      size="middle"
    />
  );
}
