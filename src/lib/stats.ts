import type { RansomwareVictim } from "./types";

export interface DailyCount {
  date: string;
  count: number;
}

export interface CrewCount {
  name: string;
  count: number;
}

/** Víctimas por día durante los últimos `days` días (fecha en UTC, `YYYY-MM-DD`). */
export function buildDailyCounts(
  victims: RansomwareVictim[],
  days: number
): DailyCount[] {
  const now = Date.now();
  const buckets = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(now - i * 86_400_000).toISOString().slice(0, 10);
    buckets.set(day, 0);
  }
  for (const victim of victims) {
    const day = victim.discovered.slice(0, 10);
    if (buckets.has(day)) {
      buckets.set(day, (buckets.get(day) ?? 0) + 1);
    }
  }
  return Array.from(buckets, ([date, count]) => ({
    date: date.slice(5),
    count,
  }));
}

/** Crews ordenados por número de víctimas. */
export function buildTopCrews(
  victims: RansomwareVictim[],
  limit: number
): CrewCount[] {
  const counts = new Map<string, number>();
  for (const victim of victims) {
    const group = victim.group || "desconocido";
    counts.set(group, (counts.get(group) ?? 0) + 1);
  }
  return Array.from(counts, ([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
