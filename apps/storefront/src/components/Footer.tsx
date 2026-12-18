import Link from "next/link"
import { STORE } from "@/lib/store"
import { Newsletter } from "./Newsletter"
import { Brand } from "./Brand"

export function Footer({ categories }: { categories: { handle: string; name: string }[] }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 12 }}>
          <div><Brand size={26} /></div>
          <span className="small muted">{STORE.name} · {STORE.tagline} · {STORE.city}</span>
          <Newsletter />
        </div>
        <div className="footer-cols">
          <div>
            <strong>Tienda</strong>
            {categories.map((c) => (
              <Link key={c.handle} href={`/c/${c.handle}`}>{c.name}</Link>
            ))}
          </div>
          <div>
            <strong>Ayuda</strong>
            <Link href="/guia-de-tallas">Guía de tallas</Link>
            <Link href="/envios">Envíos</Link>
            <Link href="/devoluciones">Cambios y devoluciones</Link>
            <Link href="/privacidad">Aviso de privacidad</Link>
            {STORE.email ? <a href={`mailto:${STORE.email}`}>{STORE.email}</a> : <a href={STORE.instagramUrl} rel="noopener">Escríbenos por Instagram</a>}
          </div>
          <div>
            <strong>Síguenos</strong>
            <a href={STORE.instagramUrl} rel="noopener">Instagram {STORE.instagram}</a>
            <Link href="/demo/inventario">Panel (demo)</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
