import type { Metadata } from "next";
import { PageHeading } from "@/components/page-heading";
import {
  TopCrewsChart,
  VictimsTimelineChart,
} from "@/components/ransomware-chart";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { getRansomwareStats } from "@/lib/ransomware";

export const metadata: Metadata = {
  title: "Ransomware",
  description:
    "Víctimas recientes y crews de ransomware con gráficos de tendencia, alimentado por ransomware.live.",
};

export default async function RansomwarePage() {
  const stats = await getRansomwareStats();
  const recentVictims = [...stats.victims]
    .sort((a, b) => b.discovered.localeCompare(a.discovered))
    .slice(0, 50);

  const crewMeta = new Map(stats.crews.map((crew) => [crew.name, crew]));

  const kpis = [
    { label: "Víctimas (7 días)", value: stats.victimsLast7 },
    { label: "Víctimas (30 días)", value: stats.victimsLast30 },
    { label: "En el feed reciente", value: stats.victims.length },
    { label: "Crews monitorizados", value: stats.crews.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeading
        title="Ransomware"
        description="Víctimas publicadas por los grupos de ransomware y actividad por crew, según el feed público de ransomware.live."
      />

      {stats.error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {stats.error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-border p-5">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {kpi.label}
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">
              {kpi.value.toLocaleString("es-ES")}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Víctimas por día · 30 días</CardTitle>
            <CardDescription>
              Nº de organizaciones publicadas cada día
            </CardDescription>
          </CardHeader>
          <CardContent>
            <VictimsTimelineChart data={stats.timeline} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Crews más activos</CardTitle>
            <CardDescription>
              Reparto de las víctimas del feed por grupo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TopCrewsChart data={stats.topCrews} />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="victims">
        <TabsList>
          <TabsTrigger value="victims">Víctimas recientes</TabsTrigger>
          <TabsTrigger value="crews">Crews</TabsTrigger>
        </TabsList>

        <TabsContent value="victims" className="mt-4">
          <div className="rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Descubierta</TableHead>
                  <TableHead>Organización</TableHead>
                  <TableHead>Sector</TableHead>
                  <TableHead>Crew</TableHead>
                  <TableHead>País</TableHead>
                  <TableHead>Sitio</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentVictims.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                      Sin víctimas en el feed.
                    </TableCell>
                  </TableRow>
                )}
                {recentVictims.map((victim) => (
                  <TableRow key={`${victim.id}-${victim.title}`}>
                    <TableCell className="text-muted-foreground">
                      {formatDate(victim.discovered)}
                    </TableCell>
                    <TableCell className="max-w-56 truncate font-medium" title={victim.title}>
                      {victim.title}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {victim.activity || "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{victim.group}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {victim.country || "—"}
                    </TableCell>
                    <TableCell>
                      {victim.website ? (
                        <a
                          href={victim.website.startsWith("http") ? victim.website : `https://${victim.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline"
                        >
                          {victim.website.replace(/^https?:\/\//, "")}
                        </a>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="crews" className="mt-4">
          <div className="rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Crew</TableHead>
                  <TableHead>Alias</TableHead>
                  <TableHead>País</TableHead>
                  <TableHead>Víctimas en el feed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.topCrews.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                      Sin datos de crews.
                    </TableCell>
                  </TableRow>
                )}
                {stats.topCrews.map((crew) => {
                  const meta = crewMeta.get(crew.name);
                  return (
                    <TableRow key={crew.name}>
                      <TableCell className="font-medium">{crew.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {meta?.altname || "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {meta?.country || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{crew.count}</Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
