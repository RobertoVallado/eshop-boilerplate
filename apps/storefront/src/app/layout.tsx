import type { Metadata, Viewport } from "next"
import { Cormorant_Garamond, Inter } from "next/font/google"
import { CartProvider } from "@/components/CartProvider"
import { STORE } from "@/lib/store"
import "./globals.css"

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-serif" })
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: { default: `${STORE.name} · ${STORE.tagline}`, template: `%s · ${STORE.name}` },
  description: `${STORE.name}: lencería y más desde ${STORE.city}. Tallas de contorno y copa, guía de tallas y envío discreto a todo México.`,
  robots: { index: false }, // demo: keep it out of search engines
}

export const viewport: Viewport = { themeColor: "#2a1a22" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <a className="skip" href="#main">Saltar al contenido</a>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  )
}
