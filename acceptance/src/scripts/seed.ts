import { writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, ProductStatus } from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createStoresWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  uploadFilesWorkflow,
} from "@medusajs/medusa/core-flows"
import {
  addDigitalAssetWorkflow,
  createDigitalProductWorkflow,
  createLicensePolicyWorkflow,
} from "medusa-plugin-digital-products/workflows"
import { setupDigitalFulfillmentWorkflow } from "../workflows/setup-digital-fulfillment"

export default async function seedAcceptanceStore({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const { result: salesChannels } = await createSalesChannelsWorkflow(container).run({
    input: { salesChannelsData: [{ name: "Acceptance channel" }] },
  })
  const salesChannel = salesChannels[0]

  const { result: apiKeys } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [{ title: "Acceptance storefront", type: "publishable", created_by: "ci" }],
    },
  })
  const publishableKey = apiKeys[0]
  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: publishableKey.id, add: [salesChannel.id] },
  })

  await createStoresWorkflow(container).run({
    input: {
      stores: [
        {
          name: "Digital Products Acceptance Store",
          supported_currencies: [{ currency_code: "usd", is_default: true }],
          default_sales_channel_id: salesChannel.id,
        },
      ],
    },
  })
  const { result: regions } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "United States",
          currency_code: "usd",
          countries: ["us"],
          payment_providers: ["pp_system_default"],
        },
      ],
    },
  })
  const region = regions[0]
  await createTaxRegionsWorkflow(container).run({
    input: [{ country_code: "us", provider_id: "tp_system" }],
  })

  const { result: locations } = await createStockLocationsWorkflow(container).run({
    input: {
      locations: [
        {
          name: "Acceptance digital delivery",
          address: { city: "New York", country_code: "US", address_1: "Online" },
        },
      ],
    },
  })
  const location = locations[0]
  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: location.id, add: [salesChannel.id] },
  })

  const { result: profiles } = await createShippingProfilesWorkflow(container).run({
    input: { data: [{ name: "Acceptance digital products", type: "digital" }] },
  })
  const shippingProfile = profiles[0]
  await setupDigitalFulfillmentWorkflow(container).run({
    input: {
      stock_location_id: location.id,
      shipping_profile_id: shippingProfile.id,
      region_id: region.id,
    },
  })

  const { result: products } = await createProductsWorkflow(container).run({
    input: {
      products: [
        {
          title: "Acceptance Developer Toolkit",
          handle: "acceptance-developer-toolkit",
          description: "A synthetic digital product used only by automated acceptance tests.",
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: shippingProfile.id,
          options: [{ title: "Format", values: ["Digital"] }],
          variants: [
            {
              title: "Digital license",
              sku: "ACCEPTANCE-DIGITAL-LICENSE",
              manage_inventory: false,
              allow_backorder: true,
              options: { Format: "Digital" },
              prices: [{ currency_code: "usd", amount: 29 }],
            },
          ],
          sales_channels: [{ id: salesChannel.id }],
          metadata: { digital: true, acceptance: true },
        },
      ],
    },
  })

  const { result: policy } = await createLicensePolicyWorkflow(container).run({
    input: {
      name: "Acceptance perpetual license",
      license_type: "perpetual",
      max_activations: 3,
      max_downloads: 5,
      allow_offline: true,
      offline_grace_hours: 72,
      transferable: false,
      metadata: { acceptance: true },
    },
  })
  const variant = products[0].variants[0]
  const { result: digitalProduct } = await createDigitalProductWorkflow(container).run({
    input: {
      title: products[0].title,
      handle: "acceptance-developer-toolkit-license",
      product_variant_id: variant.id,
      license_policy_id: policy.id,
      status: "active",
      auto_grant: true,
      metadata: { acceptance: true },
    },
  })
  const content = "Acceptance digital download\n"
  const { result: files } = await uploadFilesWorkflow(container).run({
    input: {
      files: [
        {
          filename: "acceptance-download.txt",
          mimeType: "text/plain",
          content: Buffer.from(content).toString("base64"),
          access: "private",
        },
      ],
    },
  })
  await addDigitalAssetWorkflow(container).run({
    input: {
      digital_product_id: digitalProduct.id,
      file_id: files[0].id,
      file_name: "acceptance-download.txt",
      mime_type: "text/plain",
      byte_size: Buffer.byteLength(content),
      version: "1.0.0",
      sort_order: 0,
      metadata: { acceptance: true },
    },
  })

  await writeFile(resolve(process.cwd(), "publishable-key.txt"), publishableKey.token)
  logger.info("Acceptance seed completed")
}
