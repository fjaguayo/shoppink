"use client";

import { useRef, useState, useTransition } from "react";
import { uploadImages, deleteImage, makeMainImage } from "@/lib/admin/actions";
import { Icon } from "@/components/ui/Icon";
import { toast } from "./AdminToast";
import f from "./forms.module.css";
import s from "./productForm.module.css";

/** Subida de fotos arrastrando, con foto principal y borrado. */
export function ImageManager({ productId, images }: { productId: number; images: { id: number; url: string }[] }) {
  const [over, setOver] = useState(false);
  const [busy, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  const send = (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    start(async () => {
      // De una en una y reducidas: suben rápido y caben en el límite del servidor
      let ok = 0;
      const failed: string[] = [];
      for (const file of list.slice(0, 10)) {
        const fd = new FormData();
        fd.append("files", await shrink(file));
        const r = await uploadImages(productId, fd);
        if (r.ok) ok++;
        else failed.push(r.message);
      }
      if (failed.length) toast(failed.join(" "), "err");
      else toast(ok === 1 ? "Foto subida" : `${ok} fotos subidas`);
      if (input.current) input.current.value = "";
    });
  };

  return (
    <section className={f.fieldset} aria-labelledby="img-title">
      <h2 id="img-title" className={f.legend}>
        Fotos
      </h2>
      {images.length > 0 && (
        <ul className={s.images}>
          {images.map((img, i) => (
            <li key={img.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={`Foto ${i + 1}`} />
              {i === 0 ? (
                <span className={s.main1}>Principal</span>
              ) : (
                <button type="button" className={s.imgBtn} disabled={busy} onClick={() => start(async () => toast((await makeMainImage(productId, img.id)).message))}>
                  Poner de principal
                </button>
              )}
              <button
                type="button"
                className={`${s.imgBtn} ${s.imgDel}`}
                disabled={busy}
                onClick={() => {
                  if (window.confirm("¿Quitar esta foto? No se puede deshacer.")) start(async () => toast((await deleteImage(img.id)).message));
                }}
              >
                <Icon name="close" size={14} />
                <span className="sr-only">Quitar foto {i + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div
        className={`${s.drop} ${over ? s.dropOver : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          send(e.dataTransfer.files);
        }}
      >
        <Icon name="plus" size={24} />
        <p>
          <b>{busy ? "Subiendo…" : "Arrastra aquí las fotos"}</b>
          <br />o{" "}
          <button type="button" className={s.link} onClick={() => input.current?.click()} disabled={busy}>
            elígelas del ordenador
          </button>
        </p>
        <p className={s.note}>JPG, PNG o WebP. Las fotos grandes se reducen solas al subirlas. La primera es la que sale en el catálogo.</p>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden onChange={(e) => e.target.files && send(e.target.files)} />
      </div>
    </section>
  );
}

/** Reduce la foto a 1600 px como máximo y la pasa a WebP. Si no se puede, la deja como está. */
async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 600_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}
