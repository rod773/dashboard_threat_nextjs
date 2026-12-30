"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search, Skull, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

export function KevFilters({
  initialQ,
  initialRansomware,
  total,
}: {
  initialQ: string;
  initialRansomware: boolean;
  total: number;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);

  function navigate(next: { q?: string; ransomware?: boolean }) {
    const keyword = (next.q ?? q).trim();
    const ransomware = next.ransomware ?? initialRansomware;
    const params = new URLSearchParams();
    if (keyword) params.set("q", keyword);
    if (ransomware) params.set("ransomware", "1");
    const qs = params.toString();
    router.push(qs ? `/kev?${qs}` : "/kev");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    navigate({});
  }

  return (
    <div className="space-y-3">
      <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1 sm:max-w-sm">
          <Search
            className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar CVE, producto o vendor…"
            className="pl-8"
            aria-label="Buscar en el catálogo KEV"
          />
        </div>
        <Button type="submit" variant="secondary">
          Buscar
        </Button>
        <Button
          type="button"
          variant={initialRansomware ? "default" : "outline"}
          onClick={() => navigate({ ransomware: !initialRansomware })}
          aria-pressed={initialRansomware}
        >
          <Skull aria-hidden />
          Campañas de ransomware
        </Button>
        {(q || initialRansomware) && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => { setQ(""); navigate({ q: "", ransomware: false }); }}
          >
            <X aria-hidden />
            Limpiar
          </Button>
        )}
      </form>

      <div className="flex items-center gap-2">
        <Badge variant="secondary">{total.toLocaleString("es-ES")} resultados</Badge>
        <span className={cn("text-xs text-muted-foreground")}>
          Catálogo completo de CISA · paginado
        </span>
      </div>
    </div>
  );
}
