import Link from "next/link"
import { notFound } from "next/navigation"
import { getCatalog, getProduct } from "@/lib/catalog"
import { ProductDetail } from "@/components/ProductDetail"
import { STORE } from "@/lib/store"

export async function generateStaticParams() {
  const { products } = await getCatalog()
  return products.map((p) => ({ handle: p.handle }))
}

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) {
  const p = await getProduct((await params).handle)
  return p ? { title: p.title, description: p.description, openGraph: { title: p.title, description: p.description, type: "website" } } : {}
}

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params
  const { categories } = await getCatalog()
  const p = await getProduct(handle)
  if (!p) notFound()
  const category = categories.find((c) => c.handle === p.category)

  // Structured data: one ProductGroup with a Product per variant, so search engines and Meta see price and stock.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    name: p.title,
    description: p.description,
    productGroupID: p.code,
    brand: { "@type": "Brand", name: STORE.name },
    variesBy: ["https://schema.org/color", "https://schema.org/size"],
    hasVariant: p.variants.map((v) => ({
      "@type": "Product",
      sku: v.sku,
      color: p.colors.find((c) => c.code === v.color)?.name,
      size: v.size,
      offers: {
        "@type": "Offer",
        priceCurrency: "MXN",
        price: (p.price / 100).toFixed(2),
        availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
      },
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="wrap crumbs">
        <Link href="/">Inicio</Link> / {category && <><Link href={`/c/${category.handle}`}>{category.name}</Link> / </>}{p.title}
      </div>
      <ProductDetail product={p} />
    </>
  )
}
