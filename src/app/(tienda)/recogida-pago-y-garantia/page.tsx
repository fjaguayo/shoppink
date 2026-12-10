import { LegalPage, P } from "@/components/content/LegalPage";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Recogida, pago y garantía",
  description: "Cómo funcionan las reservas para recoger en tienda, cómo se paga y qué garantía tienen los productos.",
  path: "/recogida-pago-y-garantia",
});

export default function Page() {
  return (
    <LegalPage title="Recogida, pago y garantía" path="/recogida-pago-y-garantia">
      <h2>Cómo funciona la reserva</h2>
      <ul>
        <li>Añades los productos a tu reserva, eliges tienda y nos dejas tu teléfono.</li>
        <li>Comprobamos el stock y te avisamos cuando esté preparado. Si falta algo, te decimos cuándo llega.</li>
        <li>
          Pasas a recogerlo en el horario de la tienda. Guardamos la reserva durante <P>número de días</P>.
        </li>
      </ul>
      <h2>Envíos</h2>
      <p>
        <P>Indicar si se hacen envíos o entregas a domicilio, zona y coste. Si no se hacen, decir que solo hay recogida en tienda.</P>
      </p>
      <h2>Formas de pago</h2>
      <p>
        No se paga nada en la web. Se paga en la tienda al recoger. <P>Formas de pago aceptadas en tienda: efectivo, tarjeta, Bizum…</P>
      </p>
      <h2>Garantía</h2>
      <ul>
        <li>Productos nuevos: garantía legal de 3 años para consumidores (Real Decreto Legislativo 1/2007, tras la reforma de 2021).</li>
        <li>
          Productos reacondicionados: garantía indicada en cada ficha. <P>Confirmar plazo; para consumidores el mínimo legal en bienes de segunda mano es de 1 año</P>
        </li>
        <li>
          Cartuchos y tóner compatibles: si alguno falla, te lo cambiamos. <P>Condiciones concretas</P>
        </li>
      </ul>
      <h2>Devoluciones</h2>
      <p>
        <P>Política de cambios y devoluciones en tienda: plazo, estado del producto y si se devuelve el dinero o se da un vale.</P>
      </p>
    </LegalPage>
  );
}
