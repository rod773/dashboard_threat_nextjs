import { cacheLife, cacheTag } from "next/cache";
import { buildDailyCounts, buildTopCrews } from "./stats";
import { countSince } from "./format";
import type {
  RansomwareCrew,
  RansomwareResult,
  RansomwareVictim,
} from "./types";

const RANSOMWARE_API = "https://api.ransomware.live";

function str(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

function mapVictims(raw: unknown): RansomwareVictim[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry, index) => {
      const o = (typeof entry === "object" && entry !== null ? entry : {}) as Record<string, unknown>;
      return {
        id: str(o.id ?? o._id ?? `${index}`),
        title: str(o.post_title ?? o.title ?? o.name ?? "Sin nombre"),
        group: str(o.group_name ?? o.group ?? o.groupname ?? o.crew ?? "desconocido"),
        discovered: str(o.discovered ?? o.published ?? o.date ?? ""),
        country: str(o.country ?? ""),
        website: str(o.post_url ?? o.website ?? ""),
        description: str(o.description ?? ""),
        activity: str(o.activity ?? o.sector ?? ""),
      };
    })
    .filter((v) => v.title !== "Sin nombre" || v.group !== "desconocido");
}

function mapCrews(raw: unknown): RansomwareCrew[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      const o = (typeof entry === "object" && entry !== null ? entry : {}) as Record<string, unknown>;
      return {
        name: str(o.name ?? o.group ?? ""),
        altname: str(o.altname ?? ""),
        country: str(o.country ?? ""),
        description: str(o.description ?? ""),
      };
    })
    .filter((c) => c.name);
}

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

export async function getRansomwareData(): Promise<RansomwareResult> {
  "use cache";
  // Caché ~15 min
  cacheLife({ stale: 300, revalidate: 900, expire: 86400 });
  cacheTag("ransomware");

  const [victimsRes, crewsRes] = await Promise.allSettled([
    getJson(`${RANSOMWARE_API}/recentvictims`),
    getJson(`${RANSOMWARE_API}/groups`),
  ]);

  const victims = victimsRes.status === "fulfilled" ? mapVictims(victimsRes.value) : [];
  const crews = crewsRes.status === "fulfilled" ? mapCrews(crewsRes.value) : [];

  if (victimsRes.status === "rejected" && crewsRes.status === "rejected") {
    return { victims: [], crews: [], error: "No se pudo contactar con ransomware.live." };
  }

  return { victims, crews };
}

export interface RansomwareStats extends RansomwareResult {
  /** Víctimas por día en los últimos 30 días. */
  timeline: ReturnType<typeof buildDailyCounts>;
  /** Crews más activos (por número de víctimas). */
  topCrews: ReturnType<typeof buildTopCrews>;
  victimsLast7: number;
  victimsLast30: number;
}

/**
 * Estadísticas agregadas de ransomware (caché ~15 min).
 * Envuelve los datos crudos para poder usar `Date.now()` dentro de un alcance cacheado.
 */
export async function getRansomwareStats(): Promise<RansomwareStats> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 86400 });
  cacheTag("ransomware");

  const { victims, crews, error } = await getRansomwareData();

  return {
    victims,
    crews,
    error,
    timeline: buildDailyCounts(victims, 30),
    topCrews: buildTopCrews(victims, 10),
    victimsLast7: countSince(
      victims.map((v) => v.discovered),
      7
    ),
    victimsLast30: countSince(
      victims.map((v) => v.discovered),
      30
    ),
  };
}
