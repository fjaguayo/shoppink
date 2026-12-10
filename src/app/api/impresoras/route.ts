import { searchPrinters } from "@/lib/catalog";

/** Sugerencias del buscador por impresora: GET /api/impresoras?q=2720 */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.slice(0, 60) ?? "";
  const printers = q.trim().length >= 2 ? await searchPrinters(q, 8) : [];
  return Response.json(
    { printers },
    { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } },
  );
}
