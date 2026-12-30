import type { NextRequest } from "next/server";
import { getCves, type CveQuery } from "@/lib/nvd";
import type { Severity } from "@/lib/types";

const SEVERITIES: Severity[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "NONE", "UNKNOWN"];

function parseSeverity(value: string | null): Severity | undefined {
  if (!value) return undefined;
  const upper = value.toUpperCase();
  return (SEVERITIES as string[]).includes(upper) ? (upper as Severity) : undefined;
}

/**
 * GET /api/cves?q=ransomware&severity=HIGH&page=1
 * Devuelve CVEs de la API de NVD (caché ~30 min).
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const resultsPerPage = 20;

  const query: CveQuery = {
    keyword: params.get("q")?.trim() || undefined,
    severity: parseSeverity(params.get("severity")),
    startIndex: (page - 1) * resultsPerPage,
    resultsPerPage,
  };

  const data = await getCves(query);
  return Response.json({ page, ...data });
}
