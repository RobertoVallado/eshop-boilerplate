"use client"
import { useState } from "react"

// Approximate conversion for the demo; the real guide is set per brand and style.
const BANDS = [
  { band: 32, min: 68, max: 72 },
  { band: 34, min: 73, max: 77 },
  { band: 36, min: 78, max: 82 },
  { band: 38, min: 83, max: 87 },
]
const CUPS = [
  { cup: "A", min: 12, max: 13.9 },
  { cup: "B", min: 14, max: 15.9 },
  { cup: "C", min: 16, max: 17.9 },
  { cup: "D", min: 18, max: 19.9 },
  { cup: "DD", min: 20, max: 22 },
]

export function SizeCalculator() {
  const [under, setUnder] = useState("")
  const [bust, setBust] = useState("")
  const u = Number(under)
  const b = Number(bust)
  let result: string | null = null
  if (u && b) {
    const band = BANDS.find((x) => u >= x.min && u <= x.max + 0.99)
    const cup = CUPS.find((x) => b - u >= x.min && b - u <= x.max + 0.09)
    result = band && cup ? `Tu talla sugerida: ${band.band}${cup.cup}` : "Tus medidas están fuera de nuestra tabla actual. Escríbenos y te ayudamos."
  }
  return (
    <div className="panel" style={{ maxWidth: 520 }}>
      <strong>Calcula tu talla de brasier</strong>
      <div className="fields">
        <label className="field">Bajo busto (cm)<input inputMode="decimal" value={under} onChange={(e) => setUnder(e.target.value)} placeholder="p. ej. 75" /></label>
        <label className="field">Busto (cm)<input inputMode="decimal" value={bust} onChange={(e) => setBust(e.target.value)} placeholder="p. ej. 91" /></label>
      </div>
      <div role="status" aria-live="polite" style={{ fontSize: 20 }} className="serif">{result ?? "Escribe tus dos medidas."}</div>
      <span className="small muted">Mide con la cinta firme y horizontal. Si estás entre dos tallas, sube una talla de contorno.</span>
    </div>
  )
}
