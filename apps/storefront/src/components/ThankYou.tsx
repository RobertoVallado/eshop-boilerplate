"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import type { DemoOrder } from "./CheckoutForm"
import { formatMXN } from "@/lib/money"
import { STORE } from "@/lib/store"

export function ThankYou() {
  const [order, setOrder] = useState<DemoOrder | null | undefined>(undefined)
  useEffect(() => {
    try {
      setOrder(JSON.parse(sessionStorage.getItem("ultimo-pedido") || "null"))
    } catch {
      setOrder(null)
    }
  }, [])

  if (order === undefined) return null
  if (!order)
    return (
      <div className="panel" style={{ maxWidth: 520 }}>
        <strong>No encontramos un pedido reciente</strong>
        <Link href="/" className="btn btn-primary">Ir a la tienda</Link>
      </div>
    )

  const due = new Date(order.createdAt)
  due.setDate(due.getDate() + STORE.oxxoDays)
  const ref = `9300 ${order.number} ${String(order.total).slice(-4).padStart(4, "0")} 0042`

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ marginBottom: 8 }}>¡Gracias, {order.name.split(" ")[0]}!</h1>
        <p className="muted" style={{ margin: 0 }}>
          Pedido #{order.number} · {order.method === "oxxo" ? "pendiente de pago en OXXO" : "pagado"}. Te enviamos la confirmación a {order.email} (demo: no se envió ningún correo).
        </p>
      </div>

      {order.method === "oxxo" && (
        <div className="voucher" aria-label="Ficha OXXO de ejemplo">
          <strong>Ficha de pago OXXO (ejemplo)</strong>
          <div className="sum-row"><span>Monto a pagar</span><strong>{formatMXN(order.total)}</strong></div>
          <div className="sum-row"><span>Paga antes del</span><span>{due.toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })}</span></div>
          <div className="mono" style={{ fontSize: 18, letterSpacing: ".08em" }}>{ref}</div>
          <div className="barcode" aria-hidden="true" />
          <span className="small muted">Tus piezas quedan apartadas hasta esa fecha. Al pagar, te avisamos y preparamos tu envío.</span>
        </div>
      )}

      <div className="panel" style={{ maxWidth: 520 }}>
        {order.items.map((i, n) => (
          <div key={n} className="sum-row small">
            <span>{i.qty} × {i.title} · {i.colorName} · {i.size}</span>
            <span>{formatMXN(i.price * i.qty)}</span>
          </div>
        ))}
        <div className="sum-row small"><span>Envío</span><span>{order.shipping ? formatMXN(order.shipping) : "Gratis"}</span></div>
        <div className="sum-row sum-total"><span>Total</span><span>{formatMXN(order.total)}</span></div>
      </div>

      <div className="row">
        <Link href="/" className="btn btn-primary">Seguir comprando</Link>
        <Link href="/demo/inventario" className="btn btn-outline">Ver cómo lo recibe la tienda</Link>
      </div>
    </div>
  )
}
