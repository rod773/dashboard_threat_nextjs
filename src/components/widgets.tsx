import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { ArrowRight, Bug, Newspaper, ShieldAlert, Skull } from "lucide-react";
import {
  CveCard,
  SEVERITY_HEX,
  SEVERITY_LABEL,
} from "@/components/cve-card";
import { KevTable } from "@/components/kev-table";
import { NewsList } from "@/components/news-list";
import {
  TopCrewsChart,
  VictimsTimelineChart,
} from "@/components/ransomware-chart";
import { SeverityDonut } from "@/components/severity-chart";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getKev } from "@/lib/kev";
import { getCves } from "@/lib/nvd";
import { getRansomwareStats } from "@/lib/ransomware";
import { getNews } from "@/lib/rss";
import type { Severity } from "@/lib/types";
import { cn } from "cn";

const SEVERITY_ORDER: Severity[] = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
  "NONE",
  "UNKNOWN",
];

function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "shrink-0")}
    >
      {children}
      <ArrowRight className="size-3.5" aria-hidden />
    </Link>
  );
}

export async function HomeStats() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 86400 });
  cacheTag("home-stats");

  const [cves, kev, ransomware, news] = await Promise.all([
    getCves({ resultsPerPage: 5 }),
    getKev(),
    getRansomwareStats(),
    getNews(30),
  ]);

  const kevRansomware = kev.items.filter(
    (k) => k.knownRansomwareCampaignUse === "Known"
  ).length;

  const stats = [
    {
      label: "CVE en NVD",
      value: cves.total.toLocaleString("es-ES"),
      hint: "Vulnerabilidades publicadas",
      icon: Bug,
      error: cves.error,
    },
    {
      label: "Catálogo KEV",
      value: kev.total.toLocaleString("es-ES"),
      hint: `${kevRansomware.toLocaleString("es-ES")} con ransomware conocido`,
      icon: ShieldAlert,
      error: kev.error,
    },
    {
      label: "Víctimas ransomware (30 d)",
      value: ransomware.victimsLast30.toLocaleString("es-ES"),
      hint: `${ransomware.victims.length} víctimas en el feed reciente`,
      icon: Skull,
      error: ransomware.error,
    },
    {
      label: "Noticias agregadas",
      value: news.items.length.toLocaleString("es-ES"),
      hint: "The Hacker News + BleepingComputer",
      icon: Newspaper,
      error: news.error,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-xl border border-border p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {stat.label}
            </p>
            <stat.icon className="size-4 text-muted-foreground" aria-hidden />
          </div>
          <p className="mt-2 text-3xl font-semibold tracking-tight">
            {stat.value}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {stat.error ?? stat.hint}
          </p>
        </div>
      ))}
    </div>
  );
}

export async function SeverityWidget() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 86400 });
  cacheTag("home-stats", "cves");

  const data = await getCves({ resultsPerPage: 50 });
  const counts = new Map<Severity, number>();
  for (const cve of data.items) {
    counts.set(cve.severity, (counts.get(cve.severity) ?? 0) + 1);
  }
  const slices = SEVERITY_ORDER.filter((s) => (counts.get(s) ?? 0) > 0).map(
    (s) => ({
      name: SEVERITY_LABEL[s],
      value: counts.get(s) ?? 0,
      color: SEVERITY_HEX[s],
    })
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Severidad de los últimos CVEs</CardTitle>
        <CardDescription>
          Distribución CVSS de los {data.items.length} CVEs más recientes de NVD
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.error ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {data.error}
          </p>
        ) : (
          <SeverityDonut data={slices} />
        )}
      </CardContent>
    </Card>
  );
}

export async function RansomwareWidget() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 86400 });
  cacheTag("ransomware");

  const stats = await getRansomwareStats();
  const timeline = stats.timeline.slice(-14);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ransomware · últimos 14 días</CardTitle>
        <CardDescription>
          Víctimas publicadas por día y crews más activos del feed de
          ransomware.live
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {stats.error && (
          <p className="text-sm text-muted-foreground">{stats.error}</p>
        )}
        <div>
          <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Víctimas por día
          </p>
          <VictimsTimelineChart data={timeline} />
        </div>
        <div>
          <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Crews más activos
          </p>
          <TopCrewsChart data={stats.topCrews.slice(0, 8)} />
        </div>
      </CardContent>
    </Card>
  );
}

export async function RecentCves() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 86400 });
  cacheTag("cves");

  const data = await getCves({ resultsPerPage: 5 });

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>CVEs recientes</CardTitle>
            <CardDescription>
              Últimas vulnerabilidades publicadas en NVD
            </CardDescription>
          </div>
          <SectionLink href="/cves">Ver todas</SectionLink>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {data.error && (
          <p className="text-sm text-muted-foreground">{data.error}</p>
        )}
        {data.items.map((cve) => (
          <CveCard key={cve.id} cve={cve} compact />
        ))}
      </CardContent>
    </Card>
  );
}

export async function LatestNews() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 86400 });
  cacheTag("news");

  const { items, error } = await getNews(8);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>Noticias de seguridad</CardTitle>
            <CardDescription>Titulares agregados de los feeds RSS</CardDescription>
          </div>
          <SectionLink href="/news">Ver todas</SectionLink>
        </div>
      </CardHeader>
      <CardContent>
        {error ? (
          <p className="text-sm text-muted-foreground">{error}</p>
        ) : (
          <NewsList items={items} />
        )}
      </CardContent>
    </Card>
  );
}

export async function RecentKev() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  cacheTag("kev");

  const { items, error } = await getKev();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>KEV recientes (CISA)</CardTitle>
            <CardDescription>
              Vulnerabilidades explotadas añadidas recientemente al catálogo
            </CardDescription>
          </div>
          <SectionLink href="/kev">Ver catálogo</SectionLink>
        </div>
      </CardHeader>
      <CardContent>
        {error ? (
          <p className="text-sm text-muted-foreground">{error}</p>
        ) : (
          <KevTable entries={items.slice(0, 5)} />
        )}
      </CardContent>
    </Card>
  );
}
