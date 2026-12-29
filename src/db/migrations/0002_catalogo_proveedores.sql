-- Artículos que vienen de la tarifa de un proveedor. Debe coincidir con src/db/schema.ts.
-- source + supplier_code identifican el artículo para poder actualizarlo sin duplicarlo.
ALTER TABLE products ADD COLUMN source TEXT;
ALTER TABLE products ADD COLUMN supplier_code TEXT;
-- Se puede reservar aunque no haya unidades en tienda: se pide al proveedor.
ALTER TABLE products ADD COLUMN on_order INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX IF NOT EXISTS products_supplier_idx ON products(source, supplier_code);
