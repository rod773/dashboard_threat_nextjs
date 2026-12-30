import { Suspense } from "react";
import type { Metadata } from "next";
import { CveCard } from "@/components/cve-card";
import { CveFilters } from "@/components/cve-filters";
import { PageHeading } from "@/components/page-heading";
import { Pagination } from "@/components/pagination";
import { ListSkeleton } from "@/components/skeletons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getCves } from "@/lib/nvd";
import type { Severity } from "@/lib/types";

export const metadata: Metadata = {
  title: "CVEs",
  description:
    "Listado de vulnerabilidades públicas (CVE) con búsqueda y filtro de severidad, alimentado por la API de NVD.",
};

const PAGE_SIZE = 20;
const MAX_PAGES = 50;
const SEVERITIES: Severity[] = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
  "NONE",
  "UNKNOWN",
];

export default function CvesPage({ searchParams }: PageProps<"/cves">) {
  return (
    <div className="space-y-6">
      <PageHeading
        title="CVEs"
        description="Vulnerabilidades públicas de la API de NVD 2.0, con búsqueda por palabra clave y filtro de severidad CVSS."
      />
      <Suspense fallback={<ListSkeleton />}>
        <CveResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CveResults({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const severityRaw =
    typeof sp.severity === "string" ? sp.severity.toUpperCase() : "";
  const severity = (SEVERITIES as string[]).includes(severityRaw)
    ? (severityRaw as Severity)
    : undefined;
  const page = Math.max(
    1,
    Number.parseInt(typeof sp.page === "string" ? sp.page : "1", 10) || 1
  );

  const data = await getCves({
    keyword: q || undefined,
    severity,
    startIndex: (page - 1) * PAGE_SIZE,
    resultsPerPage: PAGE_SIZE,
  });

  const totalPages = Math.max(
    1,
    Math.min(MAX_PAGES, Math.ceil(data.total / PAGE_SIZE))
  );

  const buildHref = (target: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (severity) params.set("severity", severity);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `/cves?${qs}` : "/cves";
  };

  return (
    <div className="space-y-5">
      <CveFilters initialQ={q} initialSeverity={severity ?? ""} />

      {data.error && (
        <Alert variant="destructive">
          <AlertTitle>No se pudieron cargar los CVEs</AlertTitle>
          <AlertDescription>{data.error}</AlertDescription>
        </Alert>
      )}

      {!data.error && data.items.length === 0 && (
        <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          Sin resultados para la búsqueda actual.
        </p>
      )}

      {severity && !data.error && data.items.length > 0 && (
        <p className="text-xs text-muted-foreground">
          El filtro de severidad se aplica sobre cada página de resultados de
          NVD.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {data.items.map((cve) => (
          <CveCard key={cve.id} cve={cve} />
        ))}
      </div>

      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
