// One place for store details: header, footer, legal pages and JSON-LD all read from here.
export const STORE = {
  name: "LOE Boutique",
  wordmark: "LOE",
  tagline: "Lencería y más",
  city: "Mérida, Yucatán",
  instagram: "@loebou",
  instagramUrl: "https://www.instagram.com/loebou/",
  // Contact email not confirmed yet; until then the site points to Instagram DMs.
  email: null as string | null,
  freeShippingFrom: 149900, // centavos
  shipping: [
    { code: "estandar", label: "Envío estándar", detail: "3 a 6 días hábiles", price: 12900 },
    { code: "express", label: "Envío express", detail: "1 a 2 días hábiles", price: 24900 },
  ],
  oxxoDays: 3,
}

export const contactText = STORE.email ?? `mensaje directo en Instagram (${STORE.instagram})`
