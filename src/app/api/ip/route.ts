import type { NextRequest } from "next/server";
import type { IpReputation } from "@/lib/types";

const IP_RE =
  /^(?:\d{1,3}\.){3}\d{1,3}$|^(?:[0-9a-fA-F]{1,4}:){2,7}[0-9a-fA-F]{1,4}$/;

/**
 * GET /api/ip?ip=1.2.3.4
 * Reputación de una IP con AbuseIPDB (requiere ABUSEIPDB_API_KEY en el entorno).
 */
export async function GET(request: NextRequest) {
  const ip = request.nextUrl.searchParams.get("ip")?.trim();

  if (!ip) {
    return Response.json({ error: "Falta el parámetro ip." }, { status: 400 });
  }
  if (!IP_RE.test(ip)) {
    return Response.json({ error: "Formato de IP no válido." }, { status: 400 });
  }

  const key = process.env.ABUSEIPDB_API_KEY;
  if (!key) {
    return Response.json(
      {
        error:
          "ABUSEIPDB_API_KEY no está configurada. Crea una clave gratuita en abuseipdb.com y añádela al entorno.",
      },
      { status: 503 }
    );
  }

  try {
    const url = `https://api.abuseipdb.com/api/v2/check?ipAddress=${encodeURIComponent(ip)}&maxAgeInDays=90`;
    const res = await fetch(url, {
      headers: { Key: key, Accept: "application/json" },
    });
    if (!res.ok) {
      return Response.json(
        { error: `AbuseIPDB respondió con error ${res.status}.` },
        { status: 502 }
      );
    }
    const json = (await res.json()) as {
      data?: {
        ipAddress?: string;
        isPublic?: boolean;
        abuseConfidenceScore?: number;
        countryCode?: string | null;
        countryName?: string | null;
        isp?: string | null;
        domain?: string | null;
        usageType?: string | null;
        totalReports?: number;
        numDistinctUsers?: number;
        lastReportedAt?: string | null;
      };
    };
    const d = json.data;
    if (!d) {
      return Response.json({ error: "Respuesta inesperada de AbuseIPDB." }, { status: 502 });
    }

    const data: IpReputation = {
      ipAddress: d.ipAddress ?? ip,
      isPublic: d.isPublic ?? false,
      abuseConfidenceScore: d.abuseConfidenceScore ?? 0,
      countryCode: d.countryCode ?? null,
      countryName: d.countryName ?? null,
      isp: d.isp ?? null,
      domain: d.domain ?? null,
      usageType: d.usageType ?? null,
      totalReports: d.totalReports ?? 0,
      numDistinctUsers: d.numDistinctUsers ?? 0,
      lastReportedAt: d.lastReportedAt ?? null,
    };
    return Response.json(data);
  } catch {
    return Response.json(
      { error: "No se pudo contactar con AbuseIPDB." },
      { status: 502 }
    );
  }
}
