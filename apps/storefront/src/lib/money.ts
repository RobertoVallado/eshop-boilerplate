const fmt = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" })

/** Formats integer centavos as "$899.00 MXN". Money is never a float in storage. */
export function formatMXN(centavos: number): string {
  return `${fmt.format(centavos / 100)} MXN`
}
