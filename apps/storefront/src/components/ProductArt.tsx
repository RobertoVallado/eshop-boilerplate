// Placeholder artwork until real product photos exist: a tinted panel with a line drawing per category.
const SHAPES: Record<string, string> = {
  brasieres: "M14 46 Q30 22 50 44 Q70 22 86 46 L84 60 Q68 70 50 54 Q32 70 16 60 Z M26 34 L33 10 M74 34 L67 10 M16 52 L4 50 M84 52 L96 50",
  bodies: "M36 8 L42 8 Q50 20 58 8 L64 8 L68 40 Q66 60 70 72 Q60 80 56 92 L44 92 Q40 80 30 72 Q34 60 32 40 Z M40 30 Q50 40 60 30",
  pantis: "M12 30 L88 30 L80 48 Q64 54 58 78 L42 78 Q36 54 20 48 Z M14 36 L86 36",
  pijamas: "M38 8 L42 8 L45 28 L55 28 L58 8 L62 8 L65 30 L80 92 L20 92 L35 30 Z M35 30 Q50 38 65 30",
}

export function ProductArt({
  category,
  hex,
  ratio = "3 / 4",
  label,
  badge,
}: {
  category: string
  hex: string
  ratio?: string
  label?: string
  badge?: string
}) {
  return (
    <div
      className="art"
      style={{ aspectRatio: ratio, background: `linear-gradient(160deg, color-mix(in srgb, ${hex} 18%, #f6ebe7), color-mix(in srgb, ${hex} 38%, #ebd3d3))` }}
      role="img"
      aria-label={label ? `Imagen de ejemplo: ${label}` : "Imagen de ejemplo"}
    >
      <svg viewBox="0 0 100 100" fill="none" stroke={`color-mix(in srgb, ${hex} 60%, #2a1a22)`} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d={SHAPES[category] ?? SHAPES.bodies} />
      </svg>
      {label && <span className="art-label">{label}</span>}
      {badge && <span className="badge">{badge}</span>}
    </div>
  )
}
