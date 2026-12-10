import { randomUUID } from "node:crypto";
import { put, del } from "@vercel/blob";
import type { FileStorage } from "./index";
import { ALLOWED_IMAGE_TYPES } from "./constants";

/**
 * Vercel Blob (para publicar en Vercel, donde el disco no se conserva).
 * Necesita la variable BLOB_READ_WRITE_TOKEN, que Vercel crea al conectar un almacén Blob al proyecto.
 * La clave guardada en la base de datos es la URL pública del archivo.
 */
export class VercelBlobStorage implements FileStorage {
  async put(data: Buffer, { contentType }: { contentType: string }) {
    const ext = ALLOWED_IMAGE_TYPES[contentType];
    if (!ext) throw new Error("Tipo de imagen no permitido");
    const blob = await put(`productos/${randomUUID()}.${ext}`, data, { access: "public", contentType });
    return blob.url;
  }
  async get() {
    // Las fotos se sirven directamente desde su URL de Vercel Blob
    return null;
  }
  async delete(key: string) {
    try {
      await del(key);
    } catch {
      /* ya no existe */
    }
  }
  url(key: string) {
    return key;
  }
}
