"use client";

import { Button, Modal, Tooltip, Typography } from "antd";
import { ExpandOutlined } from "@ant-design/icons";
import { useMemo, useState } from "react";

type Props = {
  text: string | null | undefined;
  title?: string;
  meta?: unknown;
  maxWidth?: number;
};

function safeStringify(value: unknown) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export default function LongTextCell({ text, title = "Message", meta, maxWidth = 520 }: Props) {
  const [open, setOpen] = useState(false);

  const normalized = text?.trim() ?? "";
  const hasText = normalized.length > 0;

  const metaText = useMemo(() => {
    if (meta == null) return null;
    if (typeof meta === "string") return meta;
    if (typeof meta === "number" || typeof meta === "boolean") return String(meta);
    return safeStringify(meta);
  }, [meta]);

  const preview = hasText ? normalized : "—";

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", maxWidth }}>
      <Tooltip title={hasText ? normalized : undefined} mouseEnterDelay={0.5}>
        <Typography.Text
          style={{ flex: 1, minWidth: 0 }}
          ellipsis={{ tooltip: false }}
        >
          {preview}
        </Typography.Text>
      </Tooltip>

      {hasText && (
        <Button
          size="small"
          type="text"
          aria-label="Open full message"
          icon={<ExpandOutlined />}
          onClick={() => setOpen(true)}
        />
      )}

      <Modal
        title={title}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={720}
      >
        <Typography.Paragraph copyable style={{ whiteSpace: "pre-wrap" }}>
          {normalized}
        </Typography.Paragraph>

        {metaText && (
          <>
            <Typography.Title level={5} style={{ marginTop: 16 }}>
              Meta
            </Typography.Title>
            <Typography.Paragraph copyable style={{ whiteSpace: "pre-wrap" }}>
              {metaText}
            </Typography.Paragraph>
          </>
        )}
      </Modal>
    </div>
  );
}

