import { getNews } from "@/lib/rss";

/**
 * GET /api/news?limit=30
 * Noticias agregadas de los feeds RSS (The Hacker News, BleepingComputer).
 */
export async function GET(request: Request) {
  const limitParam = Number.parseInt(
    new URL(request.url).searchParams.get("limit") ?? "30",
    10
  );
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 100) : 30;
  const data = await getNews(limit);
  return Response.json(data);
}
