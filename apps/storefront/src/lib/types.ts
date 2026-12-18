export type Color = { code: string; name: string; hex: string }
export type Variant = { sku: string; color: string; size: string; stock: number; id?: string }
export type Category = { handle: string; name: string }
export type Product = {
  handle: string
  code: string
  title: string
  category: string
  /** MXN centavos, IVA included */
  price: number
  sizeType: "bra" | "letter"
  colors: Color[]
  sizes: string[]
  bestseller?: boolean
  description: string
  fit: string
  fabric: string
  variants: Variant[]
}
export type Catalog = { categories: Category[]; products: Product[] }
