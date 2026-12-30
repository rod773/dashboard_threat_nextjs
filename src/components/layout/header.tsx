"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bug, Globe, LayoutDashboard, Newspaper, ShieldAlert, ShieldCheck, Skull } from "lucide-react";
import { cn } from "cn";

const NAV_ITEMS = [
  { href: "/", label: "Resumen", icon: LayoutDashboard },
  { href: "/cves", label: "CVEs", icon: Bug },
  { href: "/kev", label: "KEV", icon: ShieldAlert },
  { href: "/ransomware", label: "Ransomware", icon: Skull },
  { href: "/news", label: "Noticias", icon: Newspaper },
  { href: "/ip", label: "IP", icon: Globe },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 lg:px-8">
        <Link href="/" className="flex items-center gap-2 lg:hidden">
          <ShieldCheck className="size-5 text-primary" aria-hidden />
          <span className="text-sm font-semibold">Threat Intel</span>
        </Link>
        <p className="hidden text-sm text-muted-foreground lg:block">
          Agregador de inteligencia de amenazas · sin backend propio
        </p>
        <span className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
          Datos públicos · actualización automática
        </span>
      </div>

      <nav
        className="flex gap-1 overflow-x-auto border-t border-border px-2 py-1.5 lg:hidden"
        aria-label="Principal móvil"
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs transition-colors",
                active
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="size-3.5" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
