import { CheckoutForm } from "@/components/CheckoutForm"

export const metadata = { title: "Pago" }

export default function CheckoutPage() {
  return (
    <div className="wrap page">
      <h1>Pago</h1>
      <CheckoutForm />
    </div>
  )
}
