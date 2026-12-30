import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { SeverityBadge } from "@/components/cve-card";
import { ListSkeleton } from "@/components/skeletons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate, formatDateTime } from "@/lib/format";
import { getKev } from "@/lib/kev";
import { getCveById } from "@/lib/nvd";

export async function generateMetadata({
  params,
}: PageProps<"/cves/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: id.toUpperCase() };
}

export default function CveDetailPage({ params }: PageProps<"/cves/[id]">) {
  return (
    <Suspense fallback={<ListSkeleton rows={4} />}>
      <CveDetail params={params} />
    </Suspense>
  );
}

async function CveDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cveId = id.toUpperCase();

  const { item, error } = await getCveById(cveId);

  if (!item) {
    if (error?.startsWith("No existe")) notFound();
    return (
      <div className="space-y-4">
        <BackLink />
        <Alert variant="destructive">
          <AlertTitle>No se pudo cargar {cveId}</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const kev = await getKev();
  const kevEntry = kev.items.find((entry) => entry.cveId === item.id);

  return (
    <div className="space-y-6">
      <BackLink />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-2xl font-semibold tracking-tight">
            {item.id}
          </h1>
          <SeverityBadge severity={item.severity} />
          {item.score !== null && (
            <Badge variant="secondary" className="font-mono">
              CVSS {item.score.toFixed(1)}
            </Badge>
          )}
          {kevEntry && <Badge variant="destructive">En catálogo KEV</Badge>}
        </div>
        {item.description && (
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        )}
      </div>

      {kevEntry && (
        <Alert>
          <ShieldAlert aria-hidden />
          <AlertTitle>Known Exploited Vulnerability (CISA)</AlertTitle>
          <AlertDescription>
            Añadida el {formatDate(kevEntry.dateAdded)} · vence el{" "}
            {formatDate(kevEntry.dueDate)} · ransomware:{" "}
            {kevEntry.knownRansomwareCampaignUse === "Known"
              ? "campaña conocida"
              : "sin campaña conocida"}
            .<br />
            {kevEntry.shortDescription}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoCard label="Publicado" value={formatDateTime(item.published)} />
        <InfoCard
          label="Última modificación"
          value={formatDateTime(item.lastModified)}
        />
        <InfoCard label="Clasificación CWE" value={item.cwe ?? "—"} mono />
        <InfoCard label="Vector CVSS" value={item.vector ?? "—"} mono />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Referencias</CardTitle>
          <CardDescription>
            Enlaces oficiales y notas de los proveedores
          </CardDescription>
        </CardHeader>
        <CardContent>
          {item.references.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Sin referencias publicadas.
            </p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {item.references.map((ref) => (
                <li key={ref.url}>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate rounded-lg border border-border px-3 py-2 text-xs transition-colors hover:bg-muted"
                    title={ref.url}
                  >
                    <span className="text-muted-foreground">
                      {ref.source || "Referencia"} ·{" "}
                    </span>
                    <span className="text-primary">{ref.url}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/cves"
      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft className="size-3.5" aria-hidden />
      Volver a CVEs
    </Link>
  );
}

function InfoCard({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={`mt-1 text-sm font-medium break-all ${mono ? "font-mono" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
