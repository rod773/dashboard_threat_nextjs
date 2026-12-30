import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export function Pagination({
  page,
  totalPages,
  buildHref,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const isFirst = page <= 1;
  const isLast = page >= totalPages;

  return (
    <nav
      className="flex items-center justify-between gap-3"
      aria-label="Paginación"
    >
      <Link
        href={buildHref(page - 1)}
        aria-disabled={isFirst}
        tabIndex={isFirst ? -1 : undefined}
        className={cn(buttonVariants({ variant: "outline" }), isFirst && "pointer-events-none opacity-50")}
      >
        <ChevronLeft className="size-4" aria-hidden />
        Anterior
      </Link>
      <span className="text-sm text-muted-foreground">
        Página {page} de {totalPages}
      </span>
      <Link
        href={buildHref(page + 1)}
        aria-disabled={isLast}
        tabIndex={isLast ? -1 : undefined}
        className={cn(buttonVariants({ variant: "outline" }), isLast && "pointer-events-none opacity-50")}
      >
        Siguiente
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </nav>
  );
}
