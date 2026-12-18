"use client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useCart } from "./CartProvider"
import { formatMXN } from "@/lib/money"
import { STORE } from "@/lib/store"

const ESTADOS = [
  "Aguascalientes", "Baja California", "Baja California Sur", "Campeche", "Chiapas", "Chihuahua", "Ciudad de México",
  "Coahuila", "Colima", "Durango", "Estado de México", "Guanajuato", "Guerrero", "Hidalgo", "Jalisco", "Michoacán",
  "Morelos", "Nayarit", "Nuevo León", "Oaxaca", "Puebla", "Querétaro", "Quintana Roo", "San Luis Potosí", "Sinaloa",
  "Sonora", "Tabasco", "Tamaulipas", "Tlaxcala", "Veracruz", "Yucatán", "Zacatecas",
]

export type DemoOrder = {
  number: string
  method: "card" | "oxxo"
  total: number
  name: string
  email: string
  items: { title: string; colorName: string; size: string; qty: number; price: number }[]
  shipping: number
  createdAt: string
}

export function CheckoutForm() {
  const cart = useCart()
  const router = useRouter()
  const [ship, setShip] = useState(STORE.shipping[0].code)
  const [method, setMethod] = useState<"card" | "oxxo">("card")

  if (!cart.ready) return <p className="muted">Cargando…</p>
  if (!cart.items.length)
    return (
      <div className="panel" style={{ maxWidth: 520 }}>
        <strong>No hay nada que pagar todavía</strong>
        <Link href="/" className="btn btn-primary">Ir a la tienda</Link>
      </div>
    )

  const option = STORE.shipping.find((s) => s.code === ship)!
  const free = cart.subtotal >= STORE.freeShippingFrom && ship === "estandar"
  const shipping = free ? 0 : option.price
  const total = cart.subtotal + shipping

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const order: DemoOrder = {
      number: String(1000 + Math.floor(Math.random() * 9000)),
      method,
      total,
      shipping,
      name: String(f.get("nombre")),
      email: String(f.get("email")),
      items: cart.items.map(({ title, colorName, size, qty, price }) => ({ title, colorName, size, qty, price })),
      createdAt: new Date().toISOString(),
    }
    sessionStorage.setItem("ultimo-pedido", JSON.stringify(order))
    cart.clear()
    router.push("/gracias")
  }

  return (
    <form className="two-col" onSubmit={submit}>
      <div>
        <fieldset>
          <legend>Contacto</legend>
          <div className="fields">
            <label className="field">Nombre completo<input name="nombre" required autoComplete="name" /></label>
            <label className="field">Correo electrónico<input name="email" type="email" required autoComplete="email" /></label>
            <label className="field">Teléfono (10 dígitos)<input name="telefono" required inputMode="numeric" pattern="[0-9]{10}" autoComplete="tel-national" /></label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Dirección de envío</legend>
          <div className="fields">
            <label className="field" style={{ gridColumn: "1 / -1" }}>Calle y número<input name="calle" required autoComplete="address-line1" /></label>
            <label className="field">Colonia<input name="colonia" required autoComplete="address-line2" /></label>
            <label className="field">Código postal<input name="cp" required inputMode="numeric" pattern="[0-9]{5}" autoComplete="postal-code" /></label>
            <label className="field">Ciudad o municipio<input name="ciudad" required autoComplete="address-level2" /></label>
            <label className="field">Estado
              <select name="estado" required defaultValue="" autoComplete="address-level1">
                <option value="" disabled>Elige tu estado</option>
                {ESTADOS.map((e) => <option key={e}>{e}</option>)}
              </select>
            </label>
            <label className="field">País<input value="México" readOnly aria-describedby="solo-mx" /></label>
          </div>
          <p id="solo-mx" className="small muted" style={{ marginBottom: 0 }}>Solo enviamos dentro de México.</p>
        </fieldset>

        <fieldset>
          <legend>Envío</legend>
          {STORE.shipping.map((s) => {
            const isFree = s.code === "estandar" && cart.subtotal >= STORE.freeShippingFrom
            return (
              <label key={s.code} className="choice">
                <input type="radio" name="envio" value={s.code} checked={ship === s.code} onChange={() => setShip(s.code)} />
                <span className="choice-body"><strong>{s.label}</strong><span className="small muted">{s.detail} · empaque discreto</span></span>
                <span>{isFree ? "Gratis" : formatMXN(s.price)}</span>
              </label>
            )
          })}
        </fieldset>

        <fieldset>
          <legend>Pago</legend>
          <label className="choice">
            <input type="radio" name="metodo" checked={method === "card"} onChange={() => setMethod("card")} />
            <span className="choice-body"><strong>Tarjeta, Apple Pay o Google Pay</strong><span className="small muted">Cargo inmediato</span></span>
          </label>
          <label className="choice">
            <input type="radio" name="metodo" checked={method === "oxxo"} onChange={() => setMethod("oxxo")} />
            <span className="choice-body"><strong>Efectivo en OXXO</strong><span className="small muted">Recibes una ficha y apartamos tu pedido {STORE.oxxoDays} días</span></span>
          </label>
          <div className="stripe-box">
            {method === "card"
              ? "En la tienda real, aquí aparece el formulario seguro de Stripe. Los datos de tu tarjeta van directo a Stripe y nunca pasan por nuestro servidor. En esta demo no se cobra nada."
              : `En la tienda real, Stripe genera una ficha OXXO con tu referencia. Las piezas quedan apartadas ${STORE.oxxoDays} días; si no se paga, vuelven al inventario. En esta demo no se cobra nada.`}
          </div>
        </fieldset>
      </div>

      <aside className="panel">
        <strong style={{ fontSize: 18 }}>Tu pedido</strong>
        {cart.items.map((i) => (
          <div key={i.sku} className="sum-row small">
            <span>{i.qty} × {i.title} · {i.colorName} · {i.size}</span>
            <span>{formatMXN(i.price * i.qty)}</span>
          </div>
        ))}
        <div className="sum-row"><span>Subtotal</span><span>{formatMXN(cart.subtotal)}</span></div>
        <div className="sum-row"><span>Envío</span><span>{shipping === 0 ? "Gratis" : formatMXN(shipping)}</span></div>
        <div className="sum-row sum-total"><span>Total</span><span>{formatMXN(total)}</span></div>
        <div className="small muted">IVA incluido.</div>
        <button type="submit" className="btn btn-primary btn-block">
          {method === "oxxo" ? "Generar ficha OXXO (demo)" : "Pagar (demo)"}
        </button>
      </aside>
    </form>
  )
}
