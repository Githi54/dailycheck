"use client";

import Link from "next/link";
import { Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import LongTextCell from "@/components/LongTextCell";

export type AccountLogRow = {
  id: string;
  createdAt: Date;
  level: "INFO" | "WARN" | "ERROR";
  message: string;
  meta: unknown;
  checkId: string;
};

function fmtDate(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function levelColor(level: AccountLogRow["level"]) {
  if (level === "ERROR") return "error";
  if (level === "WARN") return "warning";
  return "success";
}

const columns: ColumnsType<AccountLogRow> = [
  {
    title: "Time",
    dataIndex: "createdAt",
    key: "createdAt",
    render: (d) => fmtDate(d),
    sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    defaultSortOrder: "descend",
    width: 180,
  },
  {
    title: "Level",
    dataIndex: "level",
    key: "level",
    render: (level) => <Tag color={levelColor(level)}>{level}</Tag>,
    filters: [
      { text: "Info", value: "INFO" },
      { text: "Warn", value: "WARN" },
      { text: "Error", value: "ERROR" },
    ],
    onFilter: (value, record) => record.level === value,
    width: 110,
  },
  {
    title: "Message",
    dataIndex: "message",
    key: "message",
    render: (message, row) => (
      <LongTextCell title="Log message" text={message} meta={row.meta} maxWidth={680} />
    ),
  },
  {
    title: "Check",
    dataIndex: "checkId",
    key: "checkId",
    render: (id) => (
      <Link href="/checks" title={id} style={{ color: "var(--muted)" }}>
        View runs
      </Link>
    ),
    width: 120,
  },
];

export default function AccountLogsTable({ data }: { data: AccountLogRow[] }) {
  return (
    <Table<AccountLogRow>
      dataSource={data}
      columns={columns}
      rowKey="id"
      pagination={{ pageSize: 50, showSizeChanger: true }}
      size="middle"
      scroll={{ x: 900 }}
    />
  );
}

