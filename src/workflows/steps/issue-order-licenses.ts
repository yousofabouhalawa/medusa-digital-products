import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"
import { generateLicenseKey, hashCredential } from "../../utils/credentials"
import type { OrderEntitlementResult } from "./grant-order-entitlements"
import type { PreparedOrderDigitalDelivery } from "./prepare-order-digital-delivery"

export type OrderLicenseDelivery = {
  created_ids: string[]
  licenses: Array<{ product_title: string; license_key: string; expires_at: Date | string | null }>
}

export const issueOrderLicensesStep = createStep(
  "issue-order-licenses",
  async (
    input: { prepared: PreparedOrderDigitalDelivery; entitlement_result: OrderEntitlementResult },
    { container }
  ) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const toCreate: Record<string, unknown>[] = []
    const delivery: OrderLicenseDelivery["licenses"] = []

    for (const entitlement of input.entitlement_result.entitlements) {
      const product = input.prepared.products.find((candidate) => candidate.id === entitlement.digital_product_id)
      if (!product) continue
      const existing = await service.listLicenses({ entitlement_id: entitlement.id })
      const remaining = Math.max(0, entitlement.quantity - existing.length)
      const snapshot = entitlement.policy_snapshot as { max_activations?: number }

      for (let index = 0; index < remaining; index += 1) {
        const key = generateLicenseKey()
        toCreate.push({
          entitlement_id: entitlement.id,
          key_hash: hashCredential(key),
          key_prefix: key.slice(0, 9),
          status: "active",
          activation_limit: snapshot.max_activations ?? 1,
          expires_at: entitlement.expires_at,
          last_validated_at: null,
          metadata: { issued_by: "order-fulfillment" },
        })
        delivery.push({ product_title: product.title, license_key: key, expires_at: entitlement.expires_at })
      }
    }

    const created = toCreate.length ? await service.createLicenses(toCreate) : []
    const createdList = Array.isArray(created) ? created : [created]
    const result = { created_ids: createdList.map((license) => license.id), licenses: delivery }
    return new StepResponse(result, result.created_ids)
  },
  async (ids: string[] | undefined, { container }) => {
    if (!ids?.length) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.deleteLicenses(ids)
  }
)
