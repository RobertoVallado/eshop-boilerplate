import Link from "next/link"
import { STORE } from "@/lib/store"

// Text wordmark until the boutique's logo file is available.
export function Brand({ size = 30, light = false }: { size?: number; light?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label={`${STORE.name}, inicio`} style={{ color: light ? "var(--bg)" : undefined }}>
      <span style={{ fontSize: size }}>{STORE.wordmark}</span>
      <span className="brand-sub">Boutique</span>
    </Link>
  )
}
