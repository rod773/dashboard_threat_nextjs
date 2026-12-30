import type { NextRequest } from "next/server";
import { revalidateTag } from "next/cache";

const ALLOWED_TAGS = new Set(["cves", "kev", "news", "ransomware", "home-stats"]);

/**
 * GET /api/revalidate?tag=news
 * Invalida on-demand la caché etiquetada con `tag` (expiración inmediata).
 */
export async function GET(request: NextRequest) {
  const tag = request.nextUrl.searchParams.get("tag");

  if (!tag) {
    return Response.json(
      { revalidated: false, message: "Falta el parámetro tag." },
      { status: 400 }
    );
  }
  if (!ALLOWED_TAGS.has(tag)) {
    return Response.json(
      { revalidated: false, message: `Tag no permitido: ${tag}.` },
      { status: 400 }
    );
  }

  revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true, tag });
}
