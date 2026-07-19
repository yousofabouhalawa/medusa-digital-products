import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"
import { generateDownloadToken, hashCredential } from "../../utils/credentials"
import type { OrderEntitlementResult } from "./grant-order-entitlements"
import type { PreparedOrderDigitalDelivery } from "./prepare-order-digital-delivery"

export type OrderDownloadDelivery = {
  created_ids: string[]
  downloads: Array<{ product_title: string; file_name: string; token: string; expires_at: Date }>
}

export const createOrderDownloadGrantsStep = createStep(
  "create-order-download-grants",
  async (
    input: { prepared: PreparedOrderDigitalDelivery; entitlement_result: OrderEntitlementResult },
    { container }
  ) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const configuredTtl = Number(process.env.DIGITAL_PRODUCTS_DELIVERY_TOKEN_TTL_SECONDS ?? 604800)
    const ttlSeconds = Number.isFinite(configuredTtl) ? Math.min(Math.max(configuredTtl, 300), 2_592_000) : 604800
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000)
    const toCreate: Record<string, unknown>[] = []
    const downloads: OrderDownloadDelivery["downloads"] = []

    for (const entitlement of input.entitlement_result.entitlements) {
      const product = input.prepared.products.find((candidate) => candidate.id === entitlement.digital_product_id)
      if (!product) continue
      const maxUses = (entitlement.policy_snapshot as { max_downloads?: number | null }).max_downloads

      for (const asset of product.assets) {
        const token = generateDownloadToken()
        toCreate.push({
          entitlement_id: entitlement.id,
          asset_id: asset.id,
          token_hash: hashCredential(token),
          status: "issued",
          expires_at: expiresAt,
          max_uses: maxUses ?? 1,
          use_count: 0,
          last_used_at: null,
          metadata: { issued_by: "order-fulfillment" },
        })
        downloads.push({ product_title: product.title, file_name: asset.file_name, token, expires_at: expiresAt })
      }
    }

    const created = toCreate.length ? await service.createDownloadGrants(toCreate) : []
    const createdList = Array.isArray(created) ? created : [created]
    const result = { created_ids: createdList.map((grant) => grant.id), downloads }
    return new StepResponse(result, result.created_ids)
  },
  async (ids: string[] | undefined, { container }) => {
    if (!ids?.length) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.deleteDownloadGrants(ids)
  }
)
