import { cacheLife, cacheTag } from "next/cache";
import type { KevEntry, KevResult } from "./types";

const KEV_URL =
  "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";

interface KevFeedEntry {
  cveID?: string;
  vendorProject?: string;
  product?: string;
  vulnerabilityName?: string;
  dateAdded?: string;
  shortDescription?: string;
  requiredAction?: string;
  dueDate?: string;
  knownRansomwareCampaignUse?: string;
}

interface KevFeed {
  count?: number;
  dateReleased?: string;
  vulnerabilities?: KevFeedEntry[];
}

function mapEntry(raw: KevFeedEntry): KevEntry | null {
  if (!raw.cveID) return null;
  return {
    cveId: raw.cveID,
    vendorProject: raw.vendorProject ?? "",
    product: raw.product ?? "",
    vulnerabilityName: raw.vulnerabilityName ?? "",
    dateAdded: raw.dateAdded ?? "",
    shortDescription: raw.shortDescription ?? "",
    requiredAction: raw.requiredAction ?? "",
    dueDate: raw.dueDate ?? "",
    knownRansomwareCampaignUse: raw.knownRansomwareCampaignUse ?? "Unknown",
  };
}

export async function getKev(): Promise<KevResult> {
  "use cache";
  // Caché ~60 min
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  cacheTag("kev");

  try {
    const res = await fetch(KEV_URL, {
      headers: { "User-Agent": "threat-intelligence-dashboard" },
    });
    if (!res.ok) {
      return { items: [], total: 0, dateReleased: null, error: `CISA respondió con error ${res.status}.` };
    }
    const data = (await res.json()) as KevFeed;
    const items = (data.vulnerabilities ?? [])
      .map(mapEntry)
      .filter((e): e is KevEntry => e !== null)
      .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));
    return {
      items,
      total: data.count ?? items.length,
      dateReleased: data.dateReleased ?? null,
    };
  } catch {
    return {
      items: [],
      total: 0,
      dateReleased: null,
      error: "No se pudo descargar el catálogo KEV de CISA.",
    };
  }
}
