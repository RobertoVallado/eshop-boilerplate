import { cache } from "react"
import type { Catalog, Product } from "../types"
import { loadMockCatalog } from "./mock"

/** CATALOG_SOURCE=medusa reads the live Medusa store API; anything else uses data/catalog.json. */
export const catalogSource = process.env.CATALOG_SOURCE === "medusa" ? "medusa" : "mock"

export const getCatalog = cache(async (): Promise<Catalog> => {
  if (catalogSource === "medusa") {
    const { loadMedusaCatalog } = await import("./medusa")
    return loadMedusaCatalog()
  }
  return loadMockCatalog()
})

export async function getProduct(handle: string): Promise<Product | undefined> {
  return (await getCatalog()).products.find((p) => p.handle === handle)
}

export function isSoldOut(p: Product) {
  return p.variants.every((v) => v.stock === 0)
}
