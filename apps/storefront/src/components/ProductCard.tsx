import Link from "next/link"
import type { Product } from "@/lib/types"
import { formatMXN } from "@/lib/money"
import { isSoldOut } from "@/lib/catalog"
import { ProductArt } from "./ProductArt"

export function ProductCard({ product }: { product: Product }) {
  const soldOut = isSoldOut(product)
  return (
    <Link href={`/p/${product.handle}`} className="card">
      <ProductArt category={product.category} hex={product.colors[0].hex} badge={soldOut ? "Agotado" : product.bestseller ? "Favorito" : undefined} />
      <span className="card-title">{product.title}</span>
      <span className="card-meta">
        {formatMXN(product.price)} · {product.colors.length} {product.colors.length === 1 ? "color" : "colores"}
      </span>
      <span className="dots" aria-hidden="true">
        {product.colors.map((c) => (
          <span key={c.code} className="dot" style={{ background: c.hex }} />
        ))}
      </span>
    </Link>
  )
}
