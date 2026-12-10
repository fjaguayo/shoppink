import type { Metadata } from "next";
import type { Store } from "@/db/schema";

export const SITE = {
  name: "Tintas & Tóner ShoppInk",
  url: process.env.SITE_URL ?? "https://tintasytonershoppink.es",
  description:
    "Cartuchos de tinta y tóner originales y compatibles, informática, reacondicionados y alquiler de fotocopiadoras. Tiendas en Fuengirola y Marbella.",
};

/** Metadatos estándar por página: título, descripción, canónica y Open Graph completo. */
export function pageMeta({
  title,
  description = SITE.description,
  path,
  image,
  noindex,
}: {
  title?: string;
  description?: string;
  path: string;
  image?: string;
  noindex?: boolean;
}): Metadata {
  const fullTitle = title ? `${title} · ${SITE.name}` : `${SITE.name} · Fuengirola y Marbella`;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "es_ES",
      siteName: SITE.name,
      title: fullTitle,
      description,
      url: path,
      images: image ? [{ url: image, alt: title ?? SITE.name }] : [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE.name }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image ?? "/opengraph-image"] },
    robots: noindex ? { index: false, follow: false } : undefined,
  };
}

/** Teléfono a formato internacional para enlaces tel: y wa.me */
export function telHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `+34${digits.replace(/^34/, "")}`;
}

/* ---------- Datos estructurados ---------- */
export function localBusinessLd(stores: Store[]) {
  return stores.map((s) => ({
    "@context": "https://schema.org",
    "@type": ["Store", "LocalBusiness"],
    "@id": `${SITE.url}/contacto#${s.slug}`,
    name: `${SITE.name} ${s.name}`,
    url: SITE.url,
    telephone: telHref(s.phone),
    image: `${SITE.url}/opengraph-image`,
    priceRange: "€",
    address: {
      "@type": "PostalAddress",
      streetAddress: s.address,
      postalCode: s.postalCode,
      addressLocality: s.city,
      addressRegion: s.province,
      addressCountry: "ES",
    },
    ...(s.lat && s.lng ? { geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lng } } : {}),
    ...(s.mapsUrl ? { hasMap: s.mapsUrl } : {}),
    openingHoursSpecification: (s.hoursSpec ?? []).map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => `https://schema.org/${DAY[d] ?? d}`),
      opens: h.opens,
      closes: h.closes,
    })),
  }));
}
const DAY: Record<string, string> = {
  Mo: "Monday",
  Tu: "Tuesday",
  We: "Wednesday",
  Th: "Thursday",
  Fr: "Friday",
  Sa: "Saturday",
  Su: "Sunday",
};

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE.url}${it.path}`,
    })),
  };
}
