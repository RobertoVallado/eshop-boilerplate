import { readFileSync } from "node:fs"
import type { Catalog, Color, Product } from "../types"

// Reads the catalog from Medusa's store API (server side only, never exposed to the browser).
const BASE = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"

function publishableKey(): string {
  if (process.env.MEDUSA_PUBLISHABLE_KEY) return process.env.MEDUSA_PUBLISHABLE_KEY
  const file = process.env.MEDUSA_PUBLISHABLE_KEY_FILE
  if (file) return readFileSync(file, "utf8").trim()
  throw new Error("Set MEDUSA_PUBLISHABLE_KEY or MEDUSA_PUBLISHABLE_KEY_FILE")
}

async function store<T>(pathAndQuery: string): Promise<T> {
  const res = await fetch(`${BASE}${pathAndQuery}`, {
    headers: { "x-publishable-api-key": publishableKey() },
    cache: "no-store", // stock must be live; never decide availability from a cache
  })
  if (!res.ok) throw new Error(`Medusa ${pathAndQuery} → ${res.status}`)
  return res.json() as Promise<T>
}

type MOption = { id: string; title: string }
type MVariant = {
  id: string
  sku: string | null
  inventory_quantity?: number | null
  options?: { option_id: string; value: string }[]
  calculated_price?: { calculated_amount: number | null } | null
}
type MProduct = {
  handle: string
  title: string
  description: string | null
  metadata: Record<string, unknown> | null
  options?: MOption[]
  categories?: { handle: string }[]
  variants?: MVariant[]
}

export async function loadMedusaCatalog(): Promise<Catalog> {
  const { regions } = await store<{ regions: { id: string; currency_code: string }[] }>("/store/regions")
  const region = regions.find((r) => r.currency_code === "mxn")
  if (!region) throw new Error("No MXN region in Medusa. Run the seed.")

  const { product_categories } = await store<{ product_categories: { handle: string; name: string }[] }>(
    "/store/product-categories?limit=100&fields=handle,name"
  )
  const fields = "*options,*categories,*variants,*variants.options,*variants.calculated_price,+variants.inventory_quantity,+metadata"
  const { products } = await store<{ products: MProduct[] }>(
    `/store/products?limit=200&region_id=${region.id}&fields=${encodeURIComponent(fields)}`
  )

  return {
    categories: product_categories.map((c) => ({ handle: c.handle, name: c.name })),
    products: products.map((p) => toProduct(p)),
  }
}

function toProduct(p: MProduct): Product {
  const meta = p.metadata ?? {}
  const colors: Color[] = JSON.parse(String(meta.colors ?? "[]"))
  const optionTitle = new Map((p.options ?? []).map((o) => [o.id, o.title]))
  const variants = (p.variants ?? []).map((v) => {
    const opts = Object.fromEntries((v.options ?? []).map((o) => [optionTitle.get(o.option_id), o.value]))
    const color = colors.find((c) => c.name === opts.Color)
    return {
      id: v.id,
      sku: v.sku ?? v.id,
      color: color?.code ?? String(opts.Color),
      size: String(opts.Talla),
      stock: Math.max(0, v.inventory_quantity ?? 0),
    }
  })
  const amount = p.variants?.[0]?.calculated_price?.calculated_amount ?? 0
  const sizes = [...new Set(variants.map((v) => v.size))]
  return {
    handle: p.handle,
    code: String(meta.code ?? ""),
    title: p.title,
    category: p.categories?.[0]?.handle ?? "",
    price: Math.round(amount * 100), // Medusa amounts are major units; we work in centavos
    sizeType: meta.size_type === "bra" ? "bra" : "letter",
    colors,
    sizes,
    bestseller: meta.bestseller === true || meta.bestseller === "true",
    description: p.description ?? "",
    fit: String(meta.fit ?? ""),
    fabric: String(meta.fabric ?? ""),
    variants,
  }
}
