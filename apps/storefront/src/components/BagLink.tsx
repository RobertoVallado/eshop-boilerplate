"use client"
import Link from "next/link"
import { useCart } from "./CartProvider"

export function BagLink() {
  const { count } = useCart()
  return (
    <Link href="/bolsa" className="icon-btn" aria-label={`Bolsa, ${count} artículos`}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M5 8h14l-1 13H6L5 8z" />
        <path d="M9 8V6a3 3 0 016 0v2" />
      </svg>
      <span>{count}</span>
    </Link>
  )
}
