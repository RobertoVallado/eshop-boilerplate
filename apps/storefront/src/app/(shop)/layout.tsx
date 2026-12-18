import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { getCatalog } from "@/lib/catalog"

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const { categories } = await getCatalog()
  return (
    <>
      <Header categories={categories} />
      <main id="main">{children}</main>
      <Footer categories={categories} />
    </>
  )
}
