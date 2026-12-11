import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: {
    // Las fotos se reducen en el navegador antes de subirse; esto deja margen para una foto grande.
    serverActions: { bodySizeLimit: "4mb" },
    // Cada página carga solo el CSS que usa (la portada no se trae los estilos del panel)
    cssChunking: "graph",
  },
};

export default nextConfig;
