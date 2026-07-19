import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"
import type { PreparedOrderDigitalDelivery } from "./prepare-order-digital-delivery"

export type OrderEntitlementResult = {
  entitlements: Array<{
    id: string
    digital_product_id: string
    quantity: number
    expires_at: Date | string | null
    policy_snapshot: Record<string, unknown>
  }>
  created_ids: string[]
}

export const grantOrderEntitlementsStep = createStep(
  "grant-order-entitlements",
  async (input: PreparedOrderDigitalDelivery, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const entitlements: OrderEntitlementResult["entitlements"] = []
    const toCreate: Record<string, unknown>[] = []
    const now = new Date()

    for (const product of input.products) {
      const existing = await service.listEntitlements({
        digital_product_id: product.id,
        order_line_item_id: product.order_line_item_id,
      })
      if (existing.length) {
        entitlements.push(existing[0])
        continue
      }

      const expiresAt = product.policy.validity_days
        ? new Date(now.getTime() + product.policy.validity_days * 86_400_000)
        : null
      toCreate.push({
        digital_product_id: product.id,
        customer_id: input.customer_id,
        email: input.email.trim().toLowerCase(),
        order_id: input.order_id,
        order_line_item_id: product.order_line_item_id,
        status: "active",
        quantity: product.quantity,
        starts_at: now,
        expires_at: expiresAt,
        revoked_at: null,
        revocation_reason: null,
        policy_snapshot: product.policy,
        metadata: { fulfillment: "digital-products" },
      })
    }

    const created = toCreate.length ? await service.createEntitlements(toCreate) : []
    const createdList = Array.isArray(created) ? created : [created]
    entitlements.push(...createdList)
    const result = { entitlements, created_ids: createdList.map((item) => item.id) }
    return new StepResponse(result, result.created_ids)
  },
  async (ids: string[] | undefined, { container }) => {
    if (!ids?.length) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.deleteEntitlements(ids)
  }
)
