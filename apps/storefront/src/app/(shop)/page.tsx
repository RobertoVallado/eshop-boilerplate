import Link from "next/link"
import { getCatalog } from "@/lib/catalog"
import { ProductCard } from "@/components/ProductCard"
import { ProductArt } from "@/components/ProductArt"
import { STORE } from "@/lib/store"

export default async function Home() {
  const { categories, products } = await getCatalog()
  const bestsellers = products.filter((p) => p.bestseller).slice(0, 4)
  const igPosts = products.slice(0, 4)

  return (
    <>
      <section className="wrap hero">
        <div className="hero-copy">
          <div className="eyebrow">{STORE.name} · {STORE.city}</div>
          <h1>Lencería que te queda como hecha para ti.</h1>
          <p>Lencería y más, elegida en Mérida para ti: brasieres, bodies y pijamas en contorno 32 a 38 y copas A a DD, con una guía de tallas que acierta a la primera.</p>
          <div className="row" style={{ marginTop: 6 }}>
            <Link href="/c/brasieres" className="btn btn-primary">Ver la colección</Link>
            <Link href="/guia-de-tallas" className="btn btn-outline">Encuentra tu talla</Link>
          </div>
        </div>
        <div className="hero-art">
          <ProductArt category="brasieres" hex="#7A2840" ratio="4 / 5" label="Foto de campaña" />
        </div>
      </section>

      <section className="wrap section">
        <h2>Compra por categoría</h2>
        <div className="grid">
          {categories.map((c) => {
            const first = products.find((p) => p.category === c.handle)
            return (
              <Link key={c.handle} href={`/c/${c.handle}`} className="card">
                <ProductArt category={c.handle} hex={first?.colors[0].hex ?? "#E3BDB6"} />
                <span className="card-title" style={{ fontSize: 17 }}>{c.name}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>Favoritos</h2>
          <Link href="/c/brasieres">Ver todo</Link>
        </div>
        <div className="grid">
          {bestsellers.map((p) => (
            <ProductCard key={p.handle} product={p} />
          ))}
        </div>
      </section>

      <section className="band-dark">
        <div className="wrap">
          <div>
            <h2>Encuentra tu talla en dos minutos</h2>
            <p>Con dos medidas te sugerimos tu contorno y copa en cada modelo, para que comprar en línea se sienta seguro.</p>
          </div>
          <Link href="/guia-de-tallas" className="btn btn-light">Calcular mi talla</Link>
        </div>
      </section>

      <section className="wrap section" style={{ paddingTop: 64 }}>
        <div className="section-head" style={{ marginBottom: 8 }}>
          <h2>Compra nuestro Instagram</h2>
          <a href={STORE.instagramUrl} rel="noopener">{STORE.instagram}</a>
        </div>
        <p className="muted" style={{ margin: "0 0 24px" }}>
          Toca una publicación etiquetada en Instagram y termina tu compra aquí, con las mismas existencias y precios.
        </p>
        <div className="grid-ig">
          {igPosts.map((p) => (
            <Link key={p.handle} href={`/p/${p.handle}`} aria-label={`Publicación de Instagram: ${p.title}`}>
              <ProductArt category={p.category} hex={p.colors[p.colors.length - 1].hex} ratio="1 / 1" label="Publicación" />
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap trust">
        <div><strong>Empaque discreto</strong><span className="muted">Caja lisa y un nombre neutro en tu estado de cuenta.</span></div>
        <div><strong>Pago seguro</strong><span className="muted">Tarjeta, Apple Pay, Google Pay o efectivo en OXXO, procesado por Stripe.</span></div>
        <div><strong>Ayuda con tu talla</strong><span className="muted">Escríbenos por Instagram ({STORE.instagram}) antes de comprar y te asesoramos.</span></div>
        <div><strong>Cambios de talla</strong><span className="muted">Cambios en 15 días en piezas sin usar y con etiquetas. Pantis no tienen cambio por higiene.</span></div>
      </section>
    </>
  )
}
