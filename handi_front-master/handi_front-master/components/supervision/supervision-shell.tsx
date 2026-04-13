"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PageHeader } from "@/components/ui/layout";
import type { ReactNode } from "react";

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

const navItems = [
  { href: "/admin/supervision", label: "Dashboard" },
  { href: "/admin/supervision/pipeline", label: "Pipeline" },
  { href: "/admin/supervision/reports", label: "Compliance reports" },
  { href: "/admin/supervision/offers", label: "Offers" },
  { href: "/admin/supervision/candidates", label: "Candidates" },
  { href: "/admin/supervision/export", label: "Export" },
];

export function SupervisionShell({
  badge,
  title,
  description,
  children,
  actions,
}: {
  badge: string;
  title: string;
  description: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="stack-lg">
      <PageHeader badge={badge} title={title} description={description} actions={actions} />

      <nav className="flex flex-wrap gap-3">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={classes("nav-chip", active && "nav-chip-active")}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {children}
    </div>
  );
}
