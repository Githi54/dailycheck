"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

const NAV_ITEMS = [
  { key: "/", label: "Dashboard" },
  { key: "/accounts", label: "Accounts" },
  { key: "/issues", label: "Issues" },
  { key: "/checks", label: "Check Runs" },
];

export default function AppNav() {
  const pathname = usePathname();

  const active = NAV_ITEMS.reduce((best, item) => {
    if (pathname === item.key) return item.key;
    if (item.key !== "/" && pathname.startsWith(item.key)) return item.key;
    return best;
  }, "/");

  return (
    <header className="app-header">
      <div className="brand">
        <Link href="/" className="brand-logo">
          <strong>DailyCheck</strong>
        </Link>
        <span className="brand-sub">Google Ads Monitor</span>
      </div>
      <nav className="nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.key}
            href={item.key}
            className={`nav-link${active === item.key ? " nav-link--active" : ""}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
