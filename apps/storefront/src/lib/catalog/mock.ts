import data from "@data/catalog.json"
import type { Catalog } from "../types"

export async function loadMockCatalog(): Promise<Catalog> {
  return { categories: data.categories, products: data.products as Catalog["products"] }
}
