import { Suspense } from "react";
import type { Metadata } from "next";
import { KevFilters } from "@/components/kev-filters";
import { KevTable } from "@/components/kev-table";
import { PageHeading } from "@/components/page-heading";
import { Pagination } from "@/components/pagination";
import { TableSkeleton } from "@/components/skeletons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getKev } from "@/lib/kev";

export const metadata: Metadata = {
  title: "KEV (CISA)",
  description:
    "Catálogo Known Exploited Vulnerabilities de CISA con búsqueda y filtro de campañas de ransomware.",
};

const PAGE_SIZE = 50;
const MAX_PAGES = 40;

export default function KevPage({ searchParams }: PageProps<"/kev">) {
  return (
    <div className="space-y-6">
      <PageHeading
        title="Known Exploited Vulnerabilities"
        description="Catálogo oficial de CISA con vulnerabilidades explotadas en la vida real, su fecha de alta y el estado de las campañas de ransomware asociadas."
      />
      <Suspense fallback={<TableSkeleton />}>
        <KevResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function KevResults({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const ransomwareOnly = sp.ransomware === "1";
  const page = Math.max(
    1,
    Number.parseInt(typeof sp.page === "string" ? sp.page : "1", 10) || 1
  );

  const { items, dateReleased, error } = await getKev();

  let filtered = items;
  if (q) {
    const needle = q.toLowerCase();
    filtered = filtered.filter((entry) =>
      [entry.cveId, entry.vendorProject, entry.product, entry.vulnerabilityName]
        .some((field) => field.toLowerCase().includes(needle))
    );
  }
  if (ransomwareOnly) {
    filtered = filtered.filter(
      (entry) => entry.knownRansomwareCampaignUse === "Known"
    );
  }

  const totalPages = Math.max(
    1,
    Math.min(MAX_PAGES, Math.ceil(filtered.length / PAGE_SIZE))
  );
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const buildHref = (target: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (ransomwareOnly) params.set("ransomware", "1");
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `/kev?${qs}` : "/kev";
  };

  return (
    <div className="space-y-5">
      <KevFilters
        initialQ={q}
        initialRansomware={ransomwareOnly}
        total={filtered.length}
      />

      {dateReleased && (
        <p className="text-xs text-muted-foreground">
          Catálogo publicado por CISA: {dateReleased}
        </p>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertTitle>No se pudo cargar el catálogo</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!error && <KevTable entries={pageItems} />}

      <Pagination page={page} totalPages={totalPages} buildHref={buildHref} />
    </div>
  );
}
