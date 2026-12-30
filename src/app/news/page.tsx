import type { Metadata } from "next";
import { PageHeading } from "@/components/page-heading";
import { NewsList } from "@/components/news-list";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getNews } from "@/lib/rss";

export const metadata: Metadata = {
  title: "Noticias",
  description:
    "Noticias de seguridad agregadas de los feeds RSS de The Hacker News y BleepingComputer.",
};

export default async function NewsPage() {
  const { items, error } = await getNews(40);
  const sources = Array.from(new Set(items.map((item) => item.source)));

  return (
    <div className="space-y-6">
      <PageHeading
        title="Noticias de seguridad"
        description="Titulares agregados de feeds RSS públicos, ordenados por fecha y con el medio de origen."
      />

      {error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {!error && items.length === 0 && (
        <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No hay noticias disponibles ahora mismo.
        </p>
      )}

      {!error && items.length > 0 && (
        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">Todas ({items.length})</TabsTrigger>
            {sources.map((source) => (
              <TabsTrigger key={source} value={source}>
                {source} ({items.filter((item) => item.source === source).length})
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Últimos titulares</CardTitle>
                <CardDescription>
                  {sources.join(" · ")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <NewsList items={items} />
              </CardContent>
            </Card>
          </TabsContent>

          {sources.map((source) => (
            <TabsContent key={source} value={source} className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>{source}</CardTitle>
                  <CardDescription>
                    Titulares publicados por este medio
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <NewsList
                    items={items.filter((item) => item.source === source)}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
