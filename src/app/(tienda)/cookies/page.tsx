import { LegalPage } from "@/components/content/LegalPage";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({ title: "Política de cookies", path: "/cookies" });

export default function Page() {
  return (
    <LegalPage title="Política de cookies" path="/cookies">
      <p>Esta web usa muy poco: no tiene analítica, ni publicidad, ni botones de redes sociales que te rastreen.</p>
      <h2>Lo que guardamos en tu navegador</h2>
      <ul>
        <li>
          <strong>Tu reserva</strong> (<code>shoppink-reserva-v1</code>): los productos que añades, para que no se pierdan al
          cambiar de página. Es necesario para que la web funcione.
        </li>
        <li>
          <strong>Tu elección sobre cookies</strong> (<code>shoppink-consent-v1</code>): para no volver a preguntarte.
        </li>
      </ul>
      <p>Las dos se guardan solo en tu navegador (almacenamiento local) y no se envían a nadie.</p>
      <h2>Cookies de terceros: mapas de Google</h2>
      <p>
        Los mapas de las tiendas los sirve Google Maps, que instala sus propias cookies. Por eso solo se cargan si aceptas
        en el aviso de cookies o si pulsas «Mostrar mapa». Si no, verás un enlace para abrir la dirección en Google Maps.
      </p>
      <h2>Cambiar tu elección</h2>
      <p>
        Pulsa «Configurar cookies» en el pie de cualquier página y vuelve a elegir. También puedes borrar los datos de esta
        web desde la configuración de tu navegador.
      </p>
    </LegalPage>
  );
}
