"use client"
import { useState } from "react"

export function Newsletter() {
  const [done, setDone] = useState(false)
  if (done) return <p role="status">¡Gracias! Te avisaremos de lanzamientos y reabastecimientos. (Demo: no se guardó tu correo.)</p>
  return (
    <form
      className="newsletter"
      onSubmit={(e) => {
        e.preventDefault()
        setDone(true)
      }}
    >
      <label htmlFor="nl-email" style={{ flexBasis: "100%", fontSize: 15 }}>Recibe lanzamientos y avisos de reabastecimiento</label>
      <input id="nl-email" type="email" required placeholder="Correo electrónico" autoComplete="email" />
      <button className="btn btn-dark" type="submit">Suscribirme</button>
    </form>
  )
}
