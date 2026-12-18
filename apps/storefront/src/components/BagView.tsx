"use client"
import Link from "next/link"
import { useCart } from "./CartProvider"
import { ProductArt } from "./ProductArt"
import { formatMXN } from "@/lib/money"
import { STORE } from "@/lib/store"

export function BagView() {
  const cart = useCart()
  if (!cart.ready) return <p className="muted">Cargando tu bolsa…</p>
  if (!cart.items.length)
    return (
      <div className="panel" style={{ maxWidth: 520 }}>
        <strong>Tu bolsa está vacía</strong>
        <span className="muted">Explora la colección y elige tu talla.</span>
        <Link href="/c/brasieres" className="btn btn-primary">Ver brasieres</Link>
      </div>
    )
  const missing = STORE.freeShippingFrom - cart.subtotal
  return (
    <div className="two-col">
      <div>
        {cart.items.map((i) => (
          <div key={i.sku} className="line-item">
            <Link href={`/p/${i.handle}?sku=${i.sku}`}><ProductArt category={i.category} hex={i.hex} /></Link>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <Link href={`/p/${i.handle}?sku=${i.sku}`} style={{ textDecoration: "none", fontWeight: 500 }}>{i.title}</Link>
              <span className="muted small">{i.colorName} · Talla {i.size}</span>
              <div className="row" style={{ alignItems: "center" }}>
                <div className="qty">
                  <button type="button" aria-label="Quitar una" onClick={() => cart.setQty(i.sku, i.qty - 1)} disabled={i.qty <= 1}>−</button>
                  <span aria-live="polite">{i.qty}</span>
                  <button type="button" aria-label="Agregar una" onClick={() => cart.setQty(i.sku, i.qty + 1)} disabled={i.qty >= i.max}>+</button>
                </div>
                <button type="button" className="link-btn" onClick={() => cart.remove(i.sku)}>Eliminar</button>
              </div>
              {i.qty >= i.max && <span className="small" style={{ color: "var(--warn)" }}>Es todo lo disponible en esta talla</span>}
            </div>
            <div>{formatMXN(i.price * i.qty)}</div>
          </div>
        ))}
      </div>
      <aside className="panel">
        <strong style={{ fontSize: 18 }}>Resumen</strong>
        <div className="sum-row"><span>Subtotal</span><span>{formatMXN(cart.subtotal)}</span></div>
        <div className="sum-row muted small">
          <span>Envío</span>
          <span>{missing <= 0 ? "Gratis" : "Se calcula en el pago"}</span>
        </div>
        {missing > 0 && <div className="small muted">Te faltan {formatMXN(missing)} para envío gratis.</div>}
        <div className="small muted">Precios con IVA incluido. Solo enviamos dentro de México.</div>
        <Link href="/pago" className="btn btn-primary btn-block">Continuar al pago</Link>
      </aside>
    </div>
  )
}
