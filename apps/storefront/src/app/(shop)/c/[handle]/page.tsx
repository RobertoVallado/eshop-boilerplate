import Link from "next/link"
import { notFound } from "next/navigation"
import { getCatalog } from "@/lib/catalog"
import { ProductCard } from "@/components/ProductCard"

export async function generateStaticParams() {
  const { categories } = await getCatalog()
  return categories.map((c) => ({ handle: c.handle }))
}

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params
  const { categories } = await getCatalog()
  return { title: categories.find((c) => c.handle === handle)?.name ?? "Categoría" }
}

export default async function CategoryPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params
  const { categories, products } = await getCatalog()
  const category = categories.find((c) => c.handle === handle)
  if (!category) notFound()
  const items = products.filter((p) => p.category === handle)

  return (
    <div className="wrap page">
      <div className="crumbs" style={{ paddingTop: 0, marginBottom: 12 }}>
        <Link href="/">Inicio</Link> / {category.name}
      </div>
      <h1>{category.name}</h1>
      <p className="muted" style={{ marginTop: -12, marginBottom: 28 }}>{items.length} modelos</p>
      <div className="grid">
        {items.map((p) => (
          <ProductCard key={p.handle} product={p} />
        ))}
      </div>
    </div>
  )
}
