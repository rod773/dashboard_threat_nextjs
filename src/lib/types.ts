export type Severity =
  | "CRITICAL"
  | "HIGH"
  | "MEDIUM"
  | "LOW"
  | "NONE"
  | "UNKNOWN";

export interface CveReference {
  source: string;
  url: string;
}

export interface Cve {
  id: string;
  description: string;
  published: string;
  lastModified: string;
  severity: Severity;
  score: number | null;
  vector: string | null;
  cwe: string | null;
  references: CveReference[];
}

export interface CveListResult {
  items: Cve[];
  total: number;
  startIndex: number;
  resultsPerPage: number;
  error?: string;
}

export interface KevEntry {
  cveId: string;
  vendorProject: string;
  product: string;
  vulnerabilityName: string;
  dateAdded: string;
  shortDescription: string;
  requiredAction: string;
  dueDate: string;
  /** "Known" | "Unknown" */
  knownRansomwareCampaignUse: string;
}

export interface KevResult {
  items: KevEntry[];
  total: number;
  dateReleased: string | null;
  error?: string;
}

export interface RansomwareVictim {
  id: string;
  title: string;
  group: string;
  discovered: string;
  country: string;
  website: string;
  description: string;
  /** Sector de la víctima (ej. "Healthcare"). */
  activity: string;
}

export interface RansomwareCrew {
  name: string;
  altname: string;
  country: string;
  description: string;
}

export interface RansomwareResult {
  victims: RansomwareVictim[];
  crews: RansomwareCrew[];
  error?: string;
}

export interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
  contentSnippet?: string;
}

export interface NewsResult {
  items: NewsItem[];
  error?: string;
}

export interface IpReputation {
  ipAddress: string;
  isPublic: boolean;
  abuseConfidenceScore: number;
  countryCode: string | null;
  countryName: string | null;
  isp: string | null;
  domain: string | null;
  usageType: string | null;
  totalReports: number;
  numDistinctUsers: number;
  lastReportedAt: string | null;
}
