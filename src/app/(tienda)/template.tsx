import { ViewTransition } from "react";

/*
  La plantilla se vuelve a montar en cada navegación: así la página nueva
  "sale de la impresora" (se revela de arriba abajo) y la anterior se desvanece.
  Los estilos están en globals.css (.page-print).
*/
export default function TiendaTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-print" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
