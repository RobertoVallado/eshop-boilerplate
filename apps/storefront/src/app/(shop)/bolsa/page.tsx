import { BagView } from "@/components/BagView"

export const metadata = { title: "Tu bolsa" }

export default function BagPage() {
  return (
    <div className="wrap page">
      <h1>Tu bolsa</h1>
      <BagView />
    </div>
  )
}
