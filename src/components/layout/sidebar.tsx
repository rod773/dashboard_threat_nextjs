"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bug,
  Globe,
  LayoutDashboard,
  Newspaper,
  ShieldAlert,
  ShieldCheck,
  Skull,
} from "lucide-react";
import { cn } from "cn";

const NAV_ITEMS = [
  { href: "/", label: "Resumen", icon: LayoutDashboard },
  { href: "/cves", label: "CVEs", icon: Bug },
  { href: "/kev", label: "KEV (CISA)", icon: ShieldAlert },
  { href: "/ransomware", label: "Ransomware", icon: Skull },
  { href: "/news", label: "Noticias", icon: Newspaper },
  { href: "/ip", label: "Reputación IP", icon: Globe },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
      <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-5">
        <ShieldCheck className="size-5 text-primary" aria-hidden />
        <span className="text-sm font-semibold tracking-tight">
          Threat Intel
        </span>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Principal">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border px-5 py-4 text-xs text-muted-foreground">
        Fuentes públicas · caché 15–60 min
      </div>
    </aside>
  );
}
