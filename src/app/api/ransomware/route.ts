import { getRansomwareData } from "@/lib/ransomware";

/**
 * GET /api/ransomware
 * Víctimas recientes y crews de ransomware.live (caché ~15 min).
 */
export async function GET() {
  const data = await getRansomwareData();
  return Response.json(data);
}
