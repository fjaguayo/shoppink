import TiendaLayout from "./(tienda)/layout";
import NotFoundBody from "./(tienda)/not-found";

/** 404 para cualquier dirección desconocida, con la cabecera y el pie de la tienda. */
export default function NotFound() {
  return (
    <TiendaLayout params={Promise.resolve({})}>
      <NotFoundBody />
    </TiendaLayout>
  );
}
