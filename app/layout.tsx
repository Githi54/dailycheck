import type { Metadata } from "next";
import type { ReactNode } from "react";
import AntdProvider from "@/providers/AntdProvider";
import AppNav from "@/components/layout/AppNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "DailyCheck",
  description: "Automated Google Ads account & campaign daily check system.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AntdProvider>
          <div className="app-shell">
            <AppNav />
            <main className="app-main">{children}</main>
          </div>
        </AntdProvider>
      </body>
    </html>
  );
}
