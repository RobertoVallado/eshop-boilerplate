"use client"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import type { Product, Variant } from "@/lib/types"
import { formatMXN } from "@/lib/money"
import { ProductArt } from "./ProductArt"
import { useCart } from "./CartProvider"

const splitBra = (size: string) => {
  const m = size.match(/^(\d+)([A-Z]+)$/)
  return m ? { band: m[1], cup: m[2] } : { band: size, cup: "" }
}

// Default to an in-stock size near the middle of the range (34C, M) rather than the smallest.
function firstAvailable(p: Product, color: string): Variant | undefined {
  const mid = (p.sizes.length - 1) / 2
  const byMiddle = p.variants
    .filter((v) => v.color === color)
    .sort((a, b) => Math.abs(p.sizes.indexOf(a.size) - mid) - Math.abs(p.sizes.indexOf(b.size) - mid))
  return byMiddle.find((v) => v.stock > 0) ?? byMiddle[0]
}

export function ProductDetail({ product: p }: { product: Product }) {
  const cart = useCart()
  const [color, setColor] = useState(p.colors[0].code)
  const [size, setSize] = useState(() => firstAvailable(p, p.colors[0].code)?.size ?? p.sizes[0])
  const [added, setAdded] = useState<string | null>(null)
  const [notify, setNotify] = useState(false)

  // Instagram links can preselect a variant: /p/handle?sku=LBB-NOI-34C
  useEffect(() => {
    const sku = new URLSearchParams(window.location.search).get("sku")
    const v = sku && p.variants.find((x) => x.sku === sku)
    if (v) {
      setColor(v.color)
      setSize(v.size)
    }
  }, [p])

  const colorObj = p.colors.find((c) => c.code === color)!
  const variantOf = (c: string, s: string) => p.variants.find((v) => v.color === c && v.size === s)
  const variant = variantOf(color, size)
  const qty = variant?.stock ?? 0
  const inCart = cart.items.find((i) => i.sku === variant?.sku)?.qty ?? 0

  const bra = p.sizeType === "bra"
  const bands = useMemo(() => [...new Set(p.sizes.map((s) => splitBra(s).band))], [p.sizes])
  const cups = useMemo(() => [...new Set(p.sizes.map((s) => splitBra(s).cup))], [p.sizes])
  const cur = splitBra(size)

  const pickColor = (c: string) => {
    setColor(c)
    setAdded(null)
    setNotify(false)
    if (!variantOf(c, size)) setSize(firstAvailable(p, c)?.size ?? size)
  }
  const pickSize = (s: string) => {
    setSize(s)
    setAdded(null)
    setNotify(false)
  }

  let stockText = "Disponible, se envía en 1 a 2 días hábiles"
  let stockColor = "var(--ok)"
  if (qty === 0) {
    stockText = `Agotado en ${size}`
    stockColor = "var(--accent)"
  } else if (qty <= 3) {
    stockText = `Solo quedan ${qty} en ${size}`
    stockColor = "var(--warn)"
  }

  const sizeButton = (label: string, s: string) => {
    const v = variantOf(color, s)
    const out = !v || v.stock === 0
    return (
      <button
        key={s}
        type="button"
        className={`size${out ? " out" : ""}`}
        aria-pressed={size === s}
        aria-label={out ? `${label}, agotado` : label}
        onClick={() => v && pickSize(s)}
        disabled={!v}
      >
        {label}
      </button>
    )
  }

  return (
    <section className="wrap pdp">
      <div className="gallery">
        {["Frente", "Espalda", "Detalle", "Plano"].map((view) => (
          <ProductArt key={view} category={p.category} hex={colorObj.hex} label={`${view} · ${colorObj.name}`} />
        ))}
      </div>

      <div className="buy">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h1>{p.title}</h1>
          <div className="price">{formatMXN(p.price)} <span className="muted small">IVA incluido</span></div>
          <p className="muted" style={{ margin: 0 }}>{p.description}</p>
        </div>

        <div>
          <div className="opt-label">
            <div>Color: <span>{colorObj.name}</span></div>
          </div>
          <div className="swatches">
            {p.colors.map((c) => (
              <button key={c.code} type="button" className="swatch" aria-pressed={c.code === color} aria-label={c.name} onClick={() => pickColor(c.code)}>
                <span style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </div>

        {bra ? (
          <>
            <div>
              <div className="opt-label">
                Contorno <Link href="/guia-de-tallas">Guía de tallas</Link>
              </div>
              <div className="sizes">
                {bands.map((b) => {
                  const target = p.sizes.includes(`${b}${cur.cup}`) ? `${b}${cur.cup}` : p.sizes.find((s) => splitBra(s).band === b)!
                  return (
                    <button key={b} type="button" className="size" aria-pressed={cur.band === b} onClick={() => pickSize(target)}>
                      {b}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div className="opt-label">Copa</div>
              <div className="sizes">
                {cups.map((c) => (p.sizes.includes(`${cur.band}${c}`) ? sizeButton(c, `${cur.band}${c}`) : null))}
              </div>
              <div className="stock" style={{ color: stockColor }}>{stockText}</div>
            </div>
          </>
        ) : (
          <div>
            <div className="opt-label">
              Talla <Link href="/guia-de-tallas">Guía de tallas</Link>
            </div>
            <div className="sizes">{p.sizes.map((s) => sizeButton(s, s))}</div>
            <div className="stock" style={{ color: stockColor }}>{stockText}</div>
          </div>
        )}

        {qty > 0 ? (
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={inCart >= qty}
            onClick={() => {
              cart.add({
                sku: variant!.sku,
                handle: p.handle,
                title: p.title,
                category: p.category,
                colorName: colorObj.name,
                hex: colorObj.hex,
                size,
                price: p.price,
                max: qty,
              })
              setAdded(`${p.title} · ${colorObj.name} · ${size}`)
            }}
          >
            {inCart >= qty ? `Ya tienes todas las piezas disponibles en ${size}` : `Agregar a la bolsa · ${size}`}
          </button>
        ) : (
          <button type="button" className="btn btn-outline btn-block" onClick={() => setNotify(true)}>
            Avísame cuando vuelva la talla {size}
          </button>
        )}

        {notify && (
          <div role="status" className="notice">
            Listo: te escribiremos cuando vuelva {colorObj.name} {size}. (Demo: no se guardó ningún dato.)
          </div>
        )}

        {added && (
          <div role="status" className="notice">
            <strong>Agregado a tu bolsa</strong>
            <span className="muted">{added}</span>
            <div className="row">
              <Link href="/bolsa" className="btn btn-dark">Ir a la bolsa</Link>
              <Link href="/" className="btn">Seguir comprando</Link>
            </div>
          </div>
        )}

        <div className="details">
          <div><strong>Ajuste:</strong> {p.fit}</div>
          <div><strong>Tela y cuidado:</strong> {p.fabric}</div>
          <div><strong>Envío:</strong> Empaque discreto. Envío gratis desde $1,499 MXN a todo México.</div>
          <div className="small">¿Lo viste en Instagram? Mismas existencias y mismo precio que la publicación.</div>
          <div className="small mono">SKU {variant?.sku}</div>
        </div>
      </div>
    </section>
  )
}
