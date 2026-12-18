"use client"
import { useMemo, useState } from "react"
import type { Product } from "@/lib/types"

type Row = { sku: string; title: string; color: string; size: string; stock: number }
type Filter = "todos" | "bajo" | "agotado"

export function InventoryTable({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState<Filter>("todos")
  const [q, setQ] = useState("")
  const rows: Row[] = useMemo(
    () =>
      products.flatMap((p) =>
        p.variants.map((v) => ({
          sku: v.sku,
          title: p.title,
          color: p.colors.find((c) => c.code === v.color)?.name ?? v.color,
          size: v.size,
          stock: v.stock,
        }))
      ),
    [products]
  )
  const shown = rows.filter((r) => {
    if (filter === "bajo" && !(r.stock > 0 && r.stock <= 3)) return false
    if (filter === "agotado" && r.stock !== 0) return false
    const s = q.trim().toLowerCase()
    return !s || r.sku.toLowerCase().includes(s) || r.title.toLowerCase().includes(s) || r.color.toLowerCase().includes(s)
  })

  return (
    <>
      <div className="toolbar">
        <input type="search" placeholder="Buscar por SKU, modelo o color" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar variantes" />
        <div className="seg" role="group" aria-label="Filtrar por existencia">
          {(["todos", "bajo", "agotado"] as Filter[]).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === "todos" ? "Todos" : f === "bajo" ? "Bajo" : "Agotado"}
            </button>
          ))}
        </div>
        <span className="small muted">{shown.length} variantes</span>
      </div>
      <div className="table-wrap">
        <table className="t">
          <thead>
            <tr>
              <th scope="col">SKU</th>
              <th scope="col">Modelo</th>
              <th scope="col">Color</th>
              <th scope="col">Talla</th>
              <th scope="col" className="num">Existencia</th>
              <th scope="col">Estado</th>
              <th scope="col">Instagram</th>
            </tr>
          </thead>
          <tbody>
            {shown.slice(0, 80).map((r) => (
              <tr key={r.sku}>
                <th scope="row" className="mono" style={{ fontWeight: 500 }}>{r.sku}</th>
                <td>{r.title}</td>
                <td>{r.color}</td>
                <td>{r.size}</td>
                <td className="num">{r.stock}</td>
                <td>
                  {r.stock === 0 ? <span className="pill pill-out">Agotado</span> : r.stock <= 3 ? <span className="pill pill-low">Bajo</span> : <span className="pill pill-ok">Disponible</span>}
                </td>
                <td>{r.stock === 0 ? "Agotado en Instagram" : "Sincronizado"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {shown.length > 80 && <p className="small muted">Mostrando 80 de {shown.length}. Usa la búsqueda para filtrar.</p>}
    </>
  )
}
