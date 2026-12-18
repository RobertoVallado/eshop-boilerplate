import Link from "next/link"
import { Brand } from "./Brand"
import { BagLink } from "./BagLink"

export function Header({ categories }: { categories: { handle: string; name: string }[] }) {
  return (
    <>
      <div className="demo-bar">
        Demo: productos, precios y existencias de ejemplo. No se realiza ningún cobro. ·{" "}
        <Link href="/demo/inventario">Ver el panel de inventario</Link>
      </div>
      <div className="announce">Desde Mérida, Yucatán · Empaque discreto · Envíos a todo México</div>
      <header className="header">
        <Brand />
        <nav aria-label="Principal" className="nav">
          {categories.map((c) => (
            <Link key={c.handle} href={`/c/${c.handle}`}>{c.name}</Link>
          ))}
          <Link href="/guia-de-tallas">Guía de tallas</Link>
        </nav>
        <BagLink />
      </header>
    </>
  )
}
