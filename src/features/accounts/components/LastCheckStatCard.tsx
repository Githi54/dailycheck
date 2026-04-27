"use client";

import { Card, Statistic, Tag } from "antd";

type Props = {
  status: string | null | undefined;
  dateLabel?: string | null;
};

function statusColor(status: string) {
  if (status === "PASSED") return "success";
  if (status === "FAILED") return "error";
  return "default";
}

export default function LastCheckStatCard({ status, dateLabel }: Props) {
  const value = status ?? "UNKNOWN";

  return (
    <Card style={{ flex: 1 }}>
      <Statistic
        title="Last check"
        value={value}
        formatter={(v) => (
          <Tag
            color={statusColor(String(v))}
            style={{ fontSize: "0.9rem", padding: "4px 12px", marginInlineEnd: 0 }}
          >
            {String(v)}
          </Tag>
        )}
      />
      {dateLabel && (
        <div style={{ color: "var(--muted)", fontSize: "0.82rem", marginTop: 8 }}>
          {dateLabel}
        </div>
      )}
    </Card>
  );
}

