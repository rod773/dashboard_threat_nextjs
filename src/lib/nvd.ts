import { cacheLife, cacheTag } from "next/cache";
import type { Cve, CveListResult, CveReference, Severity } from "./types";

const NVD_API = "https://services.nvd.nist.gov/rest/json/cves/2.0";

const SEVERITIES: Severity[] = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
  "NONE",
  "UNKNOWN",
];

interface NvdCvssData {
  baseScore?: number;
  baseSeverity?: string;
  vectorString?: string;
}

interface NvdMetric {
  cvssData?: NvdCvssData;
  baseSeverity?: string;
}

interface NvdDescription {
  lang?: string;
  value?: string;
}

interface NvdWeakness {
  description?: NvdDescription[];
}

interface NvdReference {
  source?: string;
  url?: string;
}

interface NvdCve {
  id?: string;
  published?: string;
  lastModified?: string;
  descriptions?: NvdDescription[];
  metrics?: Record<string, NvdMetric[] | undefined>;
  weaknesses?: NvdWeakness[];
  references?: NvdReference[];
}

interface NvdResponse {
  totalResults?: number;
  vulnerabilities?: { cve?: NvdCve }[];
}

export interface CveQuery {
  keyword?: string;
  severity?: Severity;
  startIndex?: number;
  resultsPerPage?: number;
}

function nvdHeaders(): Record<string, string> {
  const key = process.env.NVD_API_KEY;
  return key ? { apiKey: key } : {};
}

function normalizeSeverity(value: unknown): Severity {
  const upper = String(value ?? "").toUpperCase();
  return (SEVERITIES as string[]).includes(upper)
    ? (upper as Severity)
    : "UNKNOWN";
}

function pickMetric(metrics: NvdCve["metrics"]): NvdMetric | undefined {
  if (!metrics) return undefined;
  const order = [
    "cvssMetricV40",
    "cvssMetricV31",
    "cvssMetricV30",
    "cvssMetricV2",
  ];
  for (const key of order) {
    const list = metrics[key];
    if (list && list.length > 0) return list[0];
  }
  return undefined;
}

function mapCve(raw: NvdCve | undefined): Cve | null {
  if (!raw?.id) return null;
  const description =
    raw.descriptions?.find((d) => d.lang === "en")?.value ??
    raw.descriptions?.[0]?.value ??
    "";
  const metric = pickMetric(raw.metrics);
  const severity = normalizeSeverity(
    metric?.cvssData?.baseSeverity ?? metric?.baseSeverity
  );
  const cwe =
    raw.weaknesses?.[0]?.description?.find((d) => d.lang === "en")?.value ??
    raw.weaknesses?.[0]?.description?.[0]?.value ??
    null;
  const references: CveReference[] = (raw.references ?? [])
    .filter((r): r is NvdReference & { url: string } => Boolean(r.url))
    .slice(0, 20)
    .map((r) => ({ source: r.source ?? "", url: r.url }));

  return {
    id: raw.id,
    description,
    published: raw.published ?? "",
    lastModified: raw.lastModified ?? "",
    severity,
    score: typeof metric?.cvssData?.baseScore === "number" ? metric.cvssData.baseScore : null,
    vector: metric?.cvssData?.vectorString ?? null,
    cwe,
    references,
  };
}

export async function getCves(query: CveQuery = {}): Promise<CveListResult> {
  "use cache";
  // Caché ~30 min (stale 5 min, revalidación en background a los 30 min)
  cacheLife({ stale: 300, revalidate: 1800, expire: 86400 });
  cacheTag("cves");

  const {
    keyword,
    severity,
    startIndex = 0,
    resultsPerPage = 20,
  } = query;

  const params = new URLSearchParams({
    resultsPerPage: String(resultsPerPage),
    startIndex: String(startIndex),
  });
  if (keyword) params.set("keywordSearch", keyword);

  try {
    const res = await fetch(`${NVD_API}?${params.toString()}`, {
      headers: nvdHeaders(),
    });
    if (!res.ok) {
      return {
        items: [],
        total: 0,
        startIndex,
        resultsPerPage,
        error:
          res.status === 429
            ? "NVD limitó las peticiones (rate limit). Inténtalo en unos segundos."
            : `NVD respondió con error ${res.status}.`,
      };
    }
    const data = (await res.json()) as NvdResponse;
    let items = (data.vulnerabilities ?? [])
      .map((v) => mapCve(v.cve))
      .filter((c): c is Cve => c !== null);
    if (severity) {
      items = items.filter((c) => c.severity === severity);
    }
    return {
      items,
      total: data.totalResults ?? items.length,
      startIndex,
      resultsPerPage,
    };
  } catch {
    return {
      items: [],
      total: 0,
      startIndex,
      resultsPerPage,
      error: "No se pudo contactar con la API de NVD.",
    };
  }
}

export async function getCveById(
  cveId: string
): Promise<{ item: Cve | null; error?: string }> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 86400 });
  cacheTag("cves");

  const params = new URLSearchParams({ cveId });

  try {
    const res = await fetch(`${NVD_API}?${params.toString()}`, {
      headers: nvdHeaders(),
    });
    if (!res.ok) {
      return {
        item: null,
        error: `NVD respondió con error ${res.status}.`,
      };
    }
    const data = (await res.json()) as NvdResponse;
    const item = mapCve(data.vulnerabilities?.[0]?.cve);
    if (!item) return { item: null, error: `No existe la vulnerabilidad ${cveId}.` };
    return { item };
  } catch {
    return { item: null, error: "No se pudo contactar con la API de NVD." };
  }
}
