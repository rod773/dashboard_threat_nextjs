import { getKev } from "@/lib/kev";

/**
 * GET /api/kev
 * Catálogo completo de Known Exploited Vulnerabilities de CISA (caché ~60 min).
 */
export async function GET() {
  const data = await getKev();
  return Response.json(data);
}
