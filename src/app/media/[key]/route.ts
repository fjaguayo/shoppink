import { storage } from "@/lib/storage";

// Sirve las imágenes subidas desde el panel (almacenamiento local de la demo).
export async function GET(_req: Request, ctx: RouteContext<"/media/[key]">) {
  const { key } = await ctx.params;
  let file;
  try {
    file = await storage().get(key);
  } catch {
    file = null;
  }
  if (!file) return new Response("No encontrado", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
