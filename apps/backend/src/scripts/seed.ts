import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import path from "node:path"
import { CreateInventoryLevelInput, ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"

/**
 * Seeds a Mexico-only demo store from data/catalog.json (the same file the static mock storefront uses):
 * region Mexico (MXN), IVA 16% tax region, one stock location, flat-rate shipping, a publishable key,
 * categories, products with Color x Talla variants, and stock levels per variant.
 *
 * Catalog prices are integer centavos. Medusa v2 stores amounts in major units, so they are divided by 100 here.
 */

type CatalogColor = { code: string; name: string; hex: string }
type CatalogVariant = { sku: string; color: string; size: string; stock: number }
type CatalogProduct = {
  handle: string; code: string; title: string; category: string; price: number
  sizeType: "bra" | "letter"; colors: CatalogColor[]; sizes: string[]; bestseller?: boolean
  description: string; fit: string; fabric: string; variants: CatalogVariant[]
}
type Catalog = { categories: { handle: string; name: string }[]; products: CatalogProduct[] }

function loadCatalog(): Catalog {
  const file = process.env.CATALOG_FILE || path.resolve(process.cwd(), "../../data/catalog.json")
  return JSON.parse(readFileSync(file, "utf8"))
}

export default async function seedLingerieStore({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT)
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL)
  const storeModuleService = container.resolve(Modules.STORE)
  const catalog = loadCatalog()

  logger.info("Seeding store (MXN)...")
  const [store] = await storeModuleService.listStores()
  // Reuse the sales channel Medusa creates on first migration. The publishable key must map to exactly
  // one sales channel, or the store API can't compute stock (inventory_quantity).
  let salesChannels = store.default_sales_channel_id
    ? await salesChannelModuleService.listSalesChannels({ id: store.default_sales_channel_id })
    : []
  if (!salesChannels.length) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: { salesChannelsData: [{ name: "Tienda en línea" }] },
    })
    salesChannels = result
  }
  const salesChannel = salesChannels[0]

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        name: "LOE Boutique",
        supported_currencies: [{ currency_code: "mxn", is_default: true }],
        default_sales_channel_id: salesChannel.id,
      },
    },
  })

  logger.info("Seeding region Mexico...")
  const { result: regionResult } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "México",
          currency_code: "mxn",
          countries: ["mx"],
          payment_providers: ["pp_system_default"],
          automatic_taxes: true,
          is_tax_inclusive: true,
        },
      ],
    },
  })
  const region = regionResult[0]

  await createTaxRegionsWorkflow(container).run({
    input: [{ country_code: "mx", provider_id: "tp_system", default_tax_rate: { name: "IVA", code: "IVA", rate: 16 } }],
  })

  logger.info("Seeding stock location...")
  const { result: stockLocationResult } = await createStockLocationsWorkflow(container).run({
    input: { locations: [{ name: "LOE Boutique Mérida", address: { city: "Mérida", province: "Yucatán", country_code: "MX", address_1: "" } }] },
  })
  const stockLocation = stockLocationResult[0]

  await updateStoresWorkflow(container).run({
    input: { selector: { id: store.id }, update: { default_location_id: stockLocation.id } },
  })

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })

  logger.info("Seeding shipping...")
  const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({ type: "default" })
  let shippingProfile = shippingProfiles.length ? shippingProfiles[0] : null
  if (!shippingProfile) {
    const { result } = await createShippingProfilesWorkflow(container).run({
      input: { data: [{ name: "Perfil de envío", type: "default" }] },
    })
    shippingProfile = result[0]
  }

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "Envíos desde Mérida a todo México",
    type: "shipping",
    service_zones: [{ name: "México", geo_zones: [{ country_code: "mx", type: "country" }] }],
  })

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  })

  const storeRules = [
    { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
    { attribute: "is_return", value: "false", operator: "eq" as const },
  ]
  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Envío estándar",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: { label: "Estándar", description: "3 a 6 días hábiles.", code: "estandar" },
        prices: [{ currency_code: "mxn", amount: 129 }, { region_id: region.id, amount: 129 }],
        rules: storeRules,
      },
      {
        name: "Envío express",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: { label: "Express", description: "1 a 2 días hábiles.", code: "express" },
        prices: [{ currency_code: "mxn", amount: 249 }, { region_id: region.id, amount: 249 }],
        rules: storeRules,
      },
    ],
  })

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: stockLocation.id, add: [salesChannel.id] },
  })

  logger.info("Seeding publishable API key...")
  const { data: keys } = await query.graph({ entity: "api_key", fields: ["id", "token"], filters: { type: "publishable" } })
  let publishableKey = keys?.[0] as { id: string; token: string } | undefined
  if (!publishableKey) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: { api_keys: [{ title: "Storefront", type: "publishable", created_by: "" }] },
    })
    publishableKey = result[0] as unknown as { id: string; token: string }
  }
  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: publishableKey.id, add: [salesChannel.id] },
  })
  if (process.env.PUBLISHABLE_KEY_FILE) {
    mkdirSync(path.dirname(process.env.PUBLISHABLE_KEY_FILE), { recursive: true })
    writeFileSync(process.env.PUBLISHABLE_KEY_FILE, publishableKey.token)
    logger.info(`Publishable key written to ${process.env.PUBLISHABLE_KEY_FILE}`)
  }

  logger.info("Seeding categories and products...")
  const { result: categoryResult } = await createProductCategoriesWorkflow(container).run({
    input: {
      product_categories: catalog.categories.map((c) => ({ name: c.name, handle: c.handle, is_active: true })),
    },
  })
  const categoryId = (handle: string) => categoryResult.find((c) => c.handle === handle)!.id

  await createProductsWorkflow(container).run({
    input: {
      products: catalog.products.map((p) => ({
        title: p.title,
        handle: p.handle,
        description: p.description,
        status: ProductStatus.PUBLISHED,
        category_ids: [categoryId(p.category)],
        shipping_profile_id: shippingProfile!.id,
        // Storefront-only display data (colour swatches, fit and fabric notes)
        metadata: {
          code: p.code,
          size_type: p.sizeType,
          fit: p.fit,
          fabric: p.fabric,
          bestseller: !!p.bestseller,
          colors: JSON.stringify(p.colors),
        },
        options: [
          { title: "Color", values: p.colors.map((c) => c.name) },
          { title: "Talla", values: p.sizes },
        ],
        variants: p.variants.map((v) => {
          const color = p.colors.find((c) => c.code === v.color)!
          return {
            title: `${color.name} / ${v.size}`,
            sku: v.sku,
            manage_inventory: true,
            options: { Color: color.name, Talla: v.size },
            prices: [{ amount: p.price / 100, currency_code: "mxn" }],
          }
        }),
        sales_channels: [{ id: salesChannel.id }],
      })),
    },
  })

  logger.info("Seeding inventory levels...")
  const stockBySku = new Map(catalog.products.flatMap((p) => p.variants.map((v) => [v.sku, v.stock] as const)))
  const { data: inventoryItems } = await query.graph({ entity: "inventory_item", fields: ["id", "sku"] })
  const inventoryLevels: CreateInventoryLevelInput[] = inventoryItems.map((item: { id: string; sku?: string | null }) => ({
    location_id: stockLocation.id,
    inventory_item_id: item.id,
    stocked_quantity: stockBySku.get(item.sku ?? "") ?? 0,
  }))
  await createInventoryLevelsWorkflow(container).run({ input: { inventory_levels: inventoryLevels } })

  logger.info(`Done: ${catalog.products.length} products, ${inventoryLevels.length} variants with stock.`)
}
