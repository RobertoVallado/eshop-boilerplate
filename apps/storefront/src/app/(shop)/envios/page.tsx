import { STORE } from "@/lib/store"
import { formatMXN } from "@/lib/money"

export const metadata = { title: "Envíos" }

export default function Shipping() {
  return (
    <div className="wrap page prose">
      <h1>Envíos</h1>
      <p className="draft">Borrador para la demo. El texto final se define con la tienda.</p>
      <p>Enviamos desde {STORE.city} a todo México. No hacemos envíos fuera del país.</p>
      <table>
        <thead><tr><th>Opción</th><th>Tiempo</th><th>Costo</th></tr></thead>
        <tbody>
          {STORE.shipping.map((s) => (
            <tr key={s.code}><td>{s.label}</td><td>{s.detail}</td><td>{formatMXN(s.price)}</td></tr>
          ))}
        </tbody>
      </table>
      <p>Envío estándar gratis en compras desde {formatMXN(STORE.freeShippingFrom)}.</p>
      <h2>Empaque discreto</h2>
      <p>Todos los pedidos van en caja lisa, sin logotipos, y el cargo aparece con un nombre neutro en tu estado de cuenta.</p>
      <h2>Seguimiento</h2>
      <p>Cuando tu pedido sale, te enviamos el número de guía por correo.</p>
    </div>
  )
}
