/*
  Capa de almacenamiento de imágenes. La aplicación solo conoce esta
  interfaz y guarda en base de datos la clave (`storageKey`), nunca rutas.
  Para pasar a S3, R2, Vercel Blob… basta con otra implementación de
  `FileStorage` y cambiar `STORAGE_DRIVER`.
*/
import { LocalStorage } from "./local";
import { VercelBlobStorage } from "./vercel-blob";

export interface FileStorage {
  /** Guarda el archivo y devuelve su clave. */
  put(data: Buffer, opts: { contentType: string; filename?: string }): Promise<string>;
  get(key: string): Promise<{ data: Buffer; contentType: string } | null>;
  delete(key: string): Promise<void>;
  /** URL pública para usar en <img src>. */
  url(key: string): string;
}

/** URL para <img src>. Las fotos de proveedor se guardan como enlace completo y se usan tal cual. */
export const imageUrl = (key: string) => (/^https:\/\//.test(key) ? key : storage().url(key));

let instance: FileStorage | null = null;

export function storage(): FileStorage {
  if (instance) return instance;
  const driver = process.env.STORAGE_DRIVER ?? "local";
  switch (driver) {
    case "local":
      instance = new LocalStorage(process.env.UPLOADS_DIR ?? "data/uploads");
      break;
    case "vercel-blob":
      instance = new VercelBlobStorage();
      break;
    default:
      throw new Error(`STORAGE_DRIVER desconocido: ${driver}`);
  }
  return instance;
}

export { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "./constants";
