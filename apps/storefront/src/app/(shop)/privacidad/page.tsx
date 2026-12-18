import { STORE, contactText } from "@/lib/store"

export const metadata = { title: "Aviso de privacidad" }

export default function Privacy() {
  return (
    <div className="wrap page prose">
      <h1>Aviso de privacidad</h1>
      <p className="draft">Borrador para la demo. El aviso final se redacta conforme a la LFPDPPP.</p>
      <p>{STORE.name}, con domicilio en {STORE.city}, es responsable del tratamiento de tus datos.</p>
      <p>Usamos tu nombre, dirección, teléfono y correo solo para procesar y enviar tus pedidos y, si lo autorizas, para enviarte novedades.</p>
      <p>Los pagos los procesa Stripe; nunca vemos ni guardamos los datos de tu tarjeta.</p>
      <p>Tus datos se almacenan en servidores ubicados en Canadá y en proveedores de servicios (Cloudflare, Stripe) que pueden tratarlos fuera de México.</p>
      <p>Para acceder, rectificar, cancelar u oponerte al uso de tus datos (derechos ARCO), contáctanos por {contactText}.</p>
    </div>
  )
}
