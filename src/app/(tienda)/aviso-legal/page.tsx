import { LegalPage, P } from "@/components/content/LegalPage";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({ title: "Aviso legal", path: "/aviso-legal" });

export default function Page() {
  return (
    <LegalPage title="Aviso legal" path="/aviso-legal">
      <h2>Datos del titular</h2>
      <p>
        En cumplimiento de la Ley 34/2002, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE),
        se informa de los datos del titular de esta web:
      </p>
      <ul>
        <li>
          Titular: <P>Razón social o nombre del autónomo</P>
        </li>
        <li>
          NIF/CIF: <P>NIF</P>
        </li>
        <li>Domicilio: Calle Salvador Cortés, Local 1, 29640 Fuengirola (Málaga)</li>
        <li>Teléfono: 951 25 43 51</li>
        <li>
          Correo electrónico: <P>correo de contacto</P>
        </li>
        <li>
          Datos registrales: <P>Registro Mercantil, tomo, folio y hoja, si es una sociedad</P>
        </li>
      </ul>
      <h2>Objeto</h2>
      <p>
        Esta web informa de los productos y servicios de Tintas & Tóner ShoppInk y permite reservar productos para recogerlos
        en tienda y enviar consultas. No se realizan ventas ni pagos a través de la web: el pago se hace en la tienda al
        recoger el pedido.
      </p>
      <h2>Precios e información de productos</h2>
      <p>
        La web no muestra precios: te los confirmamos, con IVA incluido, al preparar la reserva. Procuramos que fotos y stock estén siempre actualizados, pero pueden contener
        errores. La disponibilidad también se confirma al preparar la reserva.
      </p>
      <h2>Propiedad intelectual</h2>
      <p>
        Los textos, diseño y logotipo de esta web pertenecen a su titular. Las marcas de fabricantes que aparecen (HP, Canon,
        Epson, Brother, etc.) son propiedad de sus respectivos dueños y se citan solo para identificar los productos y su
        compatibilidad.
      </p>
      <h2>Responsabilidad</h2>
      <p>
        El titular no se hace responsable de los daños derivados de un uso indebido de la web ni de los contenidos de webs
        de terceros enlazadas desde ella.
      </p>
      <h2>Legislación aplicable</h2>
      <p>
        Esta web se rige por la legislación española. Para cualquier controversia, las partes se someten a los juzgados y
        tribunales que correspondan según la normativa de consumidores.
      </p>
    </LegalPage>
  );
}
