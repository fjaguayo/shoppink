/**
 * La tienda no publica precios: se confirman al preparar la reserva.
 * Con NEXT_PUBLIC_SHOW_PRICES=1 vuelven a verse en la web y en el panel (y también las ofertas).
 */
export const SHOW_PRICES = process.env.NEXT_PUBLIC_SHOW_PRICES === "1";
