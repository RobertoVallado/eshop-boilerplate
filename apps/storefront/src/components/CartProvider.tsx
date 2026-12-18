"use client"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

export type CartItem = {
  sku: string
  handle: string
  title: string
  category: string
  colorName: string
  hex: string
  size: string
  price: number // centavos
  qty: number
  max: number
}

type Cart = {
  items: CartItem[]
  count: number
  subtotal: number
  ready: boolean
  add: (item: Omit<CartItem, "qty">) => void
  setQty: (sku: string, qty: number) => void
  remove: (sku: string) => void
  clear: () => void
}

const KEY = "bolsa-v1"
const CartContext = createContext<Cart | null>(null)

// Demo cart kept in the browser. The real shop uses Medusa carts, which reserve stock at checkout.
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem(KEY) || "[]"))
    } catch {}
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items))
  }, [items, ready])

  const add = useCallback((item: Omit<CartItem, "qty">) => {
    setItems((cur) => {
      const found = cur.find((i) => i.sku === item.sku)
      if (found) return cur.map((i) => (i.sku === item.sku ? { ...i, qty: Math.min(i.qty + 1, i.max) } : i))
      return [...cur, { ...item, qty: 1 }]
    })
  }, [])
  const setQty = useCallback((sku: string, qty: number) => {
    setItems((cur) => cur.map((i) => (i.sku === sku ? { ...i, qty: Math.max(1, Math.min(qty, i.max)) } : i)))
  }, [])
  const remove = useCallback((sku: string) => setItems((cur) => cur.filter((i) => i.sku !== sku)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo<Cart>(
    () => ({
      items,
      ready,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
      add,
      setQty,
      remove,
      clear,
    }),
    [items, ready, add, setQty, remove, clear]
  )
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart outside CartProvider")
  return ctx
}
