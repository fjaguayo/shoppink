# Tintas & Tóner ShoppInk — web y panel (demo)

Rediseño de tintasytonershoppink.es: catálogo sin precios, buscador por modelo de impresora, reservas para recoger en tienda y panel de administración.

> La web no publica precios. Para volver a enseñarlos, define `NEXT_PUBLIC_SHOW_PRICES=1` y vuelve a compilar.

## Arrancar

Requisitos: Node.js 22 o superior.

```bash
npm install
cp .env.example .env        # en Windows: copy .env.example .env
npm run db:seed             # crea la base de datos y la llena con el catálogo de demo
npm run dev                 # http://localhost:3000
```

## Base de datos

- SQLite local en `data/shoppink.db` (no se sube al repositorio).
- Acceso con [Drizzle ORM](https://orm.drizzle.team) sobre `@libsql/client`. El esquema está en `src/db/schema.ts`.
- Las migraciones son SQL en `src/db/migrations/` y se aplican con `npm run db:migrate` (el seed también las aplica).
  Si cambias el esquema, añade un archivo nuevo numerado (`0002_…sql`) con los cambios.

| Orden | Qué hace |
| --- | --- |
| `npm run db:migrate` | Crea o actualiza las tablas sin tocar los datos. |
| `npm run db:seed` | **Borra todo** y regenera el catálogo de demo: 63 productos, 101 impresoras compatibles, las dos tiendas, el banner, los planes de fotocopiadora, 5 solicitudes de ejemplo y el usuario del panel. |

Los datos del seed están en `src/db/seed-data.ts`: para cambiar productos, precios o stock de la demo, edita ese archivo y vuelve a ejecutar `npm run db:seed`.

## Cargar los artículos de los proveedores

Con la tarifa de Depau (`Tarifa_articulos_completa….csv`) y el catálogo de Digalco (`digalco-catalogo-distribuidores-es.csv`) tal como los descargan ellos:

```bash
npm run db:catalogo -- --prueba "Tarifa Depau.csv" digalco.csv   # solo enseña qué haría
npm run db:catalogo -- "Tarifa Depau.csv" digalco.csv            # los carga
```

- **No subas esos ficheros al repositorio**: llevan precios de coste. El programa no los lee ni los guarda.
- Los artículos entran «por encargo»: se pueden reservar aunque no haya en tienda. Si el proveedor no tenía stock, sale «Consultar disponibilidad».
- Se puede repetir con una tarifa nueva. Lo que ya está solo cambia de disponibilidad, así que no se pierde lo editado en el panel. Para quitar un artículo, ocúltalo: si lo borras, vuelve en la siguiente carga.
- Los productos de demo se ocultan (no se borran). Con `--dejar-demo` se quedan.
- Qué familia va a cada categoría, y cuáles se dejan fuera, está en `src/db/catalogo/categorias.ts`.
- Las fotos se enlazan desde la web de cada proveedor.

Para la base de datos publicada (Turso), añade delante `DATABASE_URL` y `DATABASE_AUTH_TOKEN`, como en el seed. Al publicar esta versión por primera vez, ejecuta antes `npm run db:migrate` contra esa base de datos: el código nuevo necesita columnas que añade la migración.

Los importes se guardan en céntimos (`price_cents`). El precio de oferta (`sale_price_cents`) solo se muestra si es menor que el precio normal.

Para Postgres en lugar de Turso: cambia `drizzle-orm/sqlite-core` por `drizzle-orm/pg-core` en `src/db/schema.ts` (mismos campos) y el cliente de `src/db/client.ts` por `drizzle-orm/node-postgres`.

## Imágenes

Las fotos que se suben desde el panel pasan por `src/lib/storage`. En la demo se guardan en `data/uploads` y se sirven en `/media/<clave>`. En la base de datos solo se guarda la clave. Con `STORAGE_DRIVER=vercel-blob` se guardan en Vercel Blob. Para S3, R2 o similar basta con escribir otra implementación de `FileStorage`.

Mientras un producto no tenga foto, se muestra un dibujo genérico según su tipo (cartucho, tóner, portátil…).

## Panel de administración

### Credenciales de demo

- Dirección: `/admin`
- Usuario: `tienda`
- Contraseña: `ShoppInk-demo-2026`

Se crean con `npm run db:seed`. Para otras credenciales, define `ADMIN_USER` y `ADMIN_PASSWORD` en `.env` antes de ejecutar el seed. **Cámbialas siempre antes de publicar la web.**

### Qué se puede hacer

| Pantalla | Para qué |
| --- | --- |
| Resumen | Solicitudes sin atender, productos agotados o que faltan en una tienda. |
| Reservas y solicitudes | Bandeja de todo lo que llega desde la web: reservas, consultas, contacto y fotocopiadoras. Estado (nueva, en curso, lista para recoger, cerrada) y notas internas. |
| Productos | Tabla con edición rápida de precio, oferta y stock por tienda (se guarda al salir de la casilla), visible y destacado. Duplicar y borrar (con confirmación). |
| Ficha de producto | Todos los datos, impresoras compatibles (con buscador y alta de impresoras nuevas) y fotos arrastrando. Las fotos se reducen en el navegador antes de subirse. |
| Categorías y marcas | Crear, renombrar y borrar. No deja borrar lo que está en uso. |
| Banner de portada | Texto, producto, botón y activar o desactivar, con vista previa. |
| Tiendas y horarios | Teléfonos, WhatsApp, dirección, horario por días y aviso temporal con fecha de caducidad. |
| Importar y exportar | Catálogo en CSV para Excel (separador `;`). Al importar, primero enseña qué va a cambiar y los errores fila a fila. |

Seguridad: la sesión va en una cookie `httpOnly` y en la base de datos solo se guarda su hash. Cinco intentos fallidos seguidos bloquean el acceso cinco minutos. Todas las acciones del panel comprueban la sesión en el servidor.

## Páginas internas de revisión

No se enlazan desde la web y no se indexan:

- `/sistema`: sistema de diseño (colores, tipografía, componentes).
- `/sistema/catalogo`: todo el catálogo de demo y una prueba del buscador por impresora.

## Capturas

Con el servidor arrancado:

```bash
node scripts/capturas.mjs <prefijo> / /sistema
node scripts/accesibilidad.mjs / /tinta-y-toner /admin
```

Guarda capturas de página completa a 375, 768 y 1440 px en `../capturas` (usa Edge o Chrome instalados). El segundo pasa axe-core (WCAG 2.1 AA). Si alguna ruta es de `/admin`, los dos entran antes con las credenciales de demo.

## Publicar la web

El código se guarda en **GitHub** (privado) y la web se publica desde ahí. Hay dos caminos:

### Opción A: Vercel + Turso + Vercel Blob (sin servidor propio)

Vercel no guarda archivos en disco, así que la base de datos va en Turso y las fotos en Vercel Blob. El código ya está preparado para ambos.

1. Sube el proyecto a un repositorio privado de GitHub.
2. Crea una base de datos en [Turso](https://turso.tech) y copia su URL (`libsql://…`) y un token.
3. Desde tu ordenador, crea las tablas y los datos iniciales en Turso:
   ```bash
   DATABASE_URL=libsql://… DATABASE_AUTH_TOKEN=… ADMIN_USER=… ADMIN_PASSWORD=… npm run db:seed
   ```
   (En Windows PowerShell: `$env:DATABASE_URL="libsql://…"; $env:DATABASE_AUTH_TOKEN="…"; …; npm run db:seed`)
4. En [Vercel](https://vercel.com), «Add New Project» e importa el repositorio.
5. En el proyecto de Vercel, pestaña Storage, crea un almacén **Blob** y conéctalo: Vercel añade `BLOB_READ_WRITE_TOKEN`.
6. En Settings → Environment Variables añade: `DATABASE_URL`, `DATABASE_AUTH_TOKEN` y `STORAGE_DRIVER=vercel-blob`.
7. Despliega. Cada `git push` a la rama principal publica una versión nueva.
8. Para el dominio propio, Settings → Domains y sigue las instrucciones de DNS.

El plan gratuito de Vercel (Hobby) es solo para uso no comercial. Para la tienda real hace falta el plan Pro.

### Opción B: un VPS (servidor propio)

Un servidor Linux pequeño (por ejemplo, 2 GB de RAM) sirve tal cual, con SQLite y las fotos en disco:

```bash
git clone <repositorio> && cd shoppink
npm ci
cp .env.example .env   # y cambia ADMIN_USER / ADMIN_PASSWORD
npm run db:seed        # solo la primera vez: borra todo
npm run build
npm start              # puerto 3000; ponlo detrás de Caddy o Nginx con HTTPS
```

Haz copia de seguridad de la carpeta `data/` (base de datos y fotos).

### Antes de publicar la tienda real

- Cambia las credenciales del panel.
- Carga los artículos reales con `npm run db:catalogo` (oculta los de demo).
- Revisa los textos legales con un profesional.
- **No vuelvas a ejecutar `npm run db:seed` contra la base de datos real**: borra todo. Para cambios de tablas usa `npm run db:migrate`.

## Pendiente de revisar por la tienda

- Número de WhatsApp de cada tienda (campo vacío en la demo; se rellena desde el panel).
- Coordenadas de las tiendas para el mapa (de momento se enlaza a Google Maps por dirección).
- Formas de pago aceptadas en tienda y textos legales (aviso legal, privacidad, cookies).
