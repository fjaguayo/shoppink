import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import type { FileStorage } from "./index";
import { ALLOWED_IMAGE_TYPES } from "./constants";

const TYPES_BY_EXT: Record<string, string> = Object.fromEntries(
  Object.entries(ALLOWED_IMAGE_TYPES).map(([type, ext]) => [ext, type]),
);

/** Guarda en una carpeta local (demo). Se sirve por la ruta /media/<clave>. */
export class LocalStorage implements FileStorage {
  private root: string;
  constructor(dir: string) {
    this.root = resolve(/*turbopackIgnore: true*/ process.cwd(), dir);
  }

  private pathFor(key: string) {
    // Solo claves generadas por nosotros: uuid.ext, sin rutas
    if (!/^[a-f0-9-]{36}\.(jpg|png|webp|avif)$/.test(key)) throw new Error("Clave de archivo no válida");
    return join(this.root, key);
  }

  async put(data: Buffer, { contentType }: { contentType: string }) {
    const ext = ALLOWED_IMAGE_TYPES[contentType];
    if (!ext) throw new Error("Tipo de imagen no permitido");
    await mkdir(this.root, { recursive: true });
    const key = `${randomUUID()}.${ext}`;
    await writeFile(this.pathFor(key), data);
    return key;
  }

  async get(key: string) {
    try {
      const data = await readFile(this.pathFor(key));
      const ext = key.split(".").pop()!;
      return { data, contentType: TYPES_BY_EXT[ext] ?? "application/octet-stream" };
    } catch {
      return null;
    }
  }

  async delete(key: string) {
    try {
      await unlink(this.pathFor(key));
    } catch {
      /* ya no existe */
    }
  }

  url(key: string) {
    return `/media/${key}`;
  }
}
