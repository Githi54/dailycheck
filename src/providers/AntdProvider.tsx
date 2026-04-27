"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ConfigProvider, theme } from "antd";
import type { ReactNode } from "react";

export default function AntdProvider({ children }: { children: ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider
        theme={{
          algorithm: theme.defaultAlgorithm,
          token: {
            colorPrimary: "#0ea5e9",
            colorSuccess: "#10b981",
            colorWarning: "#f59e0b",
            colorError: "#ef4444",
            colorInfo: "#0ea5e9",
            colorTextBase: "#1e293b",
            colorBgBase: "#f8fafc",
            colorBgContainer: "#ffffff",
            colorBgElevated: "#ffffff",
            colorBorder: "#e2e8f0",
            colorBorderSecondary: "#f1f5f9",
            borderRadius: 12,
            fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          },
          components: {
            Card: {
              boxShadowTertiary: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
            },
            Table: {
              headerBg: "#f8fafc",
              headerColor: "#475569",
              headerBorderRadius: 8,
              rowHoverBg: "#f1f5f9",
            },
            Statistic: {
              titleFontSize: 14,
              contentFontSize: 28,
            }
          },
        }}
      >
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', color: '#1e293b' }}>
          {children}
        </div>
      </ConfigProvider>
    </AntdRegistry>
  );
}
