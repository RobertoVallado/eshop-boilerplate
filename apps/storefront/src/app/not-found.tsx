import Link from "next/link"

export default function NotFound() {
  return (
    <main id="main" className="wrap page prose">
      <h1>No encontramos esta página</h1>
      <p className="muted">Puede que el producto ya no esté disponible.</p>
      <Link href="/" className="btn btn-primary">Ir a la tienda</Link>
    </main>
  )
}
