import Link from "next/link"
import { getCatalog } from "@/lib/catalog"
import { InventoryTable } from "@/components/InventoryTable"
import { Brand } from "@/components/Brand"

export const metadata = { title: "Panel de inventario (demo)" }


const ORDERS = [
  { n: "#1042", items: "Bra balconette de encaje · Negro · 34C", source: "Instagram", pay: "Pagado · tarjeta", status: "Por empacar" },
  { n: "#1041", items: "Body de malla · Rubor · S", source: "Web", pay: "Pendiente · OXXO", status: "Apartado 3 días" },
  { n: "#1040", items: "Slip dress de satín · Champaña · L", source: "Instagram", pay: "Pagado · tarjeta", status: "Enviado" },
]

export default async function InventoryDemo() {
  const { products } = await getCatalog()
  const variants = products.flatMap((p) => p.variants)
  const low = variants.filter((v) => v.stock > 0 && v.stock <= 3).length
  const out = variants.filter((v) => v.stock === 0).length
  const units = variants.reduce((n, v) => n + v.stock, 0)

  return (
    <div className="admin">
      <aside>
        <div style={{ padding: "0 12px 20px" }}><Brand size={24} light /></div>
        <a href="#pedidos">Pedidos</a>
        <a href="#inventario" aria-current="page">Inventario</a>
        <a href="#inventario">Productos</a>
        <a href="#instagram">Catálogo de Instagram</a>
        <Link href="/">← Volver a la tienda</Link>
      </aside>
      <main id="main">
        <div className="demo-bar" style={{ borderRadius: 6, textAlign: "left" }}>
          Vista previa con datos de ejemplo. En la tienda real, la dueña gestiona esto desde el panel de administración (Medusa Admin), protegido con inicio de sesión y doble factor.
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontFamily: "var(--font-sans)", fontWeight: 600 }} id="inventario">Inventario</h1>
          <span className="small muted">Existencia por variante (modelo · color · talla). La misma base alimenta la tienda web y el catálogo de Instagram.</span>
        </div>
        <div className="kpis">
          <div className="kpi"><span className="small muted">Pedidos por empacar</span><b>12</b><span className="small muted">7 de Instagram, 5 de la web</span></div>
          <div className="kpi"><span className="small muted">Variantes con poca existencia</span><b style={{ color: "var(--warn)" }}>{low}</b><span className="small muted">3 piezas o menos</span></div>
          <div className="kpi"><span className="small muted">Variantes agotadas</span><b style={{ color: "var(--accent)" }}>{out}</b><span className="small muted">Se marcan agotadas en Instagram en minutos</span></div>
          <div className="kpi" id="instagram"><span className="small muted">Catálogo de Instagram</span><b style={{ color: "var(--ok)" }}>Sincronizado</b><span className="small muted">{products.length} modelos, {variants.length} variantes, {units} piezas</span></div>
        </div>
        <InventoryTable products={products} />
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }} id="pedidos">
          <h2 style={{ margin: 0, fontSize: 20, fontFamily: "var(--font-sans)", fontWeight: 600 }}>Pedidos recientes</h2>
          <div className="table-wrap">
            <table className="t">
              <thead><tr><th scope="col">Pedido</th><th scope="col">Artículos</th><th scope="col">Origen</th><th scope="col">Pago</th><th scope="col">Envío</th></tr></thead>
              <tbody>
                {ORDERS.map((o) => (
                  <tr key={o.n}><th scope="row">{o.n}</th><td>{o.items}</td><td>{o.source}</td><td>{o.pay}</td><td>{o.status}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
