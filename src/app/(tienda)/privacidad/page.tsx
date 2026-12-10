import { LegalPage, P } from "@/components/content/LegalPage";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({ title: "Política de privacidad", path: "/privacidad" });

export default function Page() {
  return (
    <LegalPage title="Política de privacidad" path="/privacidad">
      <h2>Quién trata tus datos</h2>
      <p>
        <P>Razón social</P>, con NIF <P>NIF</P> y domicilio en Calle Salvador Cortés, Local 1, 29640 Fuengirola (Málaga).
        Contacto: <P>correo para temas de privacidad</P>.
      </p>
      <h2>Qué datos recogemos y para qué</h2>
      <ul>
        <li>
          <strong>Reservas:</strong> nombre, teléfono, correo (opcional), tienda y productos, para preparar tu reserva y
          avisarte cuando esté lista.
        </li>
        <li>
          <strong>Consultas y contacto:</strong> los datos que nos escribas, para contestarte.
        </li>
        <li>
          <strong>Alquiler de fotocopiadoras:</strong> datos de contacto y de la empresa, para preparar un presupuesto.
        </li>
      </ul>
      <p>No usamos tus datos para publicidad ni los cedemos a terceros, salvo obligación legal.</p>
      <h2>Base legal</h2>
      <p>
        Tu consentimiento al enviar el formulario y, en el caso de reservas y presupuestos, la aplicación de medidas
        precontractuales a petición tuya (art. 6.1.a y 6.1.b del RGPD).
      </p>
      <h2>Cuánto tiempo los guardamos</h2>
      <p>
        El tiempo necesario para atender tu solicitud y, después, durante los plazos legales que correspondan. <P>Plazo concreto</P>
      </p>
      <h2>Quién más puede verlos</h2>
      <p>
        El proveedor de alojamiento de la web, como encargado del tratamiento. <P>Nombre del proveedor de alojamiento</P>
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <P>correo</P> o en
        cualquiera de las tiendas. Si crees que no hemos atendido bien tu petición, puedes reclamar ante la Agencia Española
        de Protección de Datos (aepd.es).
      </p>
    </LegalPage>
  );
}
