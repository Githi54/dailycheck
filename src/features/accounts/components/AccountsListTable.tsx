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

import { AccountsListRow as AccountRow } from "@/types";

const columns: ColumnsType<AccountRow> = [
  {
    title: "Account",
    dataIndex: "name",
    key: "name",
    render: (name, row) => <Link href={`/accounts/${row.id}`}>{name}</Link>,
    sorter: (a, b) => (a.name || "").localeCompare(b.name || ""),
  },
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    render: (s) => <Tag color={s === "ACTIVE" ? "success" : "warning"}>{s}</Tag>,
    filters: [
      { text: "Active", value: "ACTIVE" },
      { text: "Paused", value: "PAUSED" },
    ],
    onFilter: (value, record) => record.status === value,
    width: 110,
  },
  {
    title: "External ID",
    dataIndex: "externalId",
    key: "externalId",
    render: (id: string | null) =>
      id ? <code style={{ fontSize: "0.82rem" }}>{id}</code> : <span style={{ color: "var(--muted)" }}>—</span>,
  },
  {
    title: "Campaigns",
    dataIndex: "campaigns",
    key: "campaigns",
    align: "center" as const,
    sorter: (a, b) => a.campaigns - b.campaigns,
    width: 110,
  },
  {
    title: "Issues",
    dataIndex: "issues",
    key: "issues",
    align: "center" as const,
    render: (n) =>
      n > 0 ? <Tag color="error">{n}</Tag> : <span style={{ color: "var(--muted)" }}>0</span>,
    sorter: (a, b) => a.issues - b.issues,
    width: 90,
  },
  {
    title: "Last check",
    key: "lastCheck",
    render: (_, row) => {
      if (!row.latestCheckStatus) {
        return <span style={{ color: "var(--muted)" }}>Never</span>;
      }
      const color =
        row.latestCheckStatus === "PASSED"
          ? "success"
          : row.latestCheckStatus === "FAILED"
            ? "error"
            : "processing";
      return (
        <span>
          <Tag color={color}>{row.latestCheckStatus}</Tag>
          {row.latestCheckDate && (
            <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
              {fmtDate(row.latestCheckDate)}
            </div>
          )}
        </span>
      );
    },
  },
  {
    title: "",
    key: "action",
    width: 80,
    render: (_, row) => (
      <Link
        href={`/accounts/${row.id}`}
        style={{ color: "var(--accent)", fontSize: "0.85rem" }}
      >
        View →
      </Link>
    ),
  },
];

export default function AccountsListTable({ data }: { data: AccountRow[] }) {
  return (
    <Table<AccountRow>
      dataSource={data}
      columns={columns}
      rowKey="id"
      pagination={{ pageSize: 25, showSizeChanger: true }}
      size="middle"
    />
  );
}
