import Parser from "rss-parser";
import { cacheLife, cacheTag } from "next/cache";
import type { NewsItem, NewsResult } from "./types";

// parseString no usa `url.parse()` (DEP0169 de Node): el XML se descarga
// con el fetch nativo (URL WHATWG) y se parsea con xml2js por separado.
const parser = new Parser();

const FEEDS: { source: string; url: string }[] = [
  { source: "The Hacker News", url: "https://feeds.feedburner.com/TheHackersNews" },
  { source: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/" },
];

async function fetchFeedXml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "threat-intelligence-dashboard",
      Accept:
        "application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.8, */*;q=0.5",
    },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

export async function getNews(limit = 30): Promise<NewsResult> {
  "use cache";
  // Caché ~30 min
  cacheLife({ stale: 300, revalidate: 1800, expire: 86400 });
  cacheTag("news");

  const results = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const xml = await fetchFeedXml(feed.url);
      const parsed = await parser.parseString(xml);
      return (parsed.items ?? []).map<NewsItem>((item) => ({
        title: item.title ?? "(sin título)",
        link: item.link ?? "",
        pubDate: item.pubDate ?? item.isoDate ?? "",
        source: feed.source,
        contentSnippet: item.contentSnippet?.slice(0, 240),
      }));
    })
  );

  const items = results
    .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
    .filter((item) => item.link)
    .sort((a, b) => b.pubDate.localeCompare(a.pubDate))
    .slice(0, limit);

  const anyFailed = results.some((r) => r.status === "rejected");

  return {
    items,
    error:
      items.length === 0 && anyFailed
        ? "No se pudieron leer los feeds RSS."
        : undefined,
  };
}
