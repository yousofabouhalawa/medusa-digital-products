import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"

export type GrantEntitlementInput = {
  digital_product_id: string
  customer_id?: string | null
  email: string
  order_id?: string | null
  order_line_item_id?: string | null
  quantity?: number
  starts_at?: string | Date
  expires_at?: string | Date | null
  metadata?: Record<string, unknown> | null
}

export const grantEntitlementStep = createStep(
  "grant-entitlement",
  async (input: GrantEntitlementInput, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)

    if (input.order_line_item_id) {
      const existing = await service.listEntitlements({
        digital_product_id: input.digital_product_id,
        order_line_item_id: input.order_line_item_id,
      })
      if (existing.length) return new StepResponse(existing[0], null)
    }

    const product = await service.retrieveDigitalProduct(input.digital_product_id, {
      relations: ["license_policy"],
    })
    if (product.status !== "active") {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "Entitlements can only be granted for active digital products")
    }

    const startsAt = input.starts_at ? new Date(input.starts_at) : new Date()
    const expiresAt = input.expires_at
      ? new Date(input.expires_at)
      : product.license_policy.validity_days
        ? new Date(startsAt.getTime() + product.license_policy.validity_days * 86_400_000)
        : null

    const entitlement = await service.createEntitlements({
      digital_product_id: input.digital_product_id,
      customer_id: input.customer_id ?? null,
      email: input.email.trim().toLowerCase(),
      order_id: input.order_id ?? null,
      order_line_item_id: input.order_line_item_id ?? null,
      status: "active",
      quantity: input.quantity ?? 1,
      starts_at: startsAt,
      expires_at: expiresAt,
      policy_snapshot: {
        id: product.license_policy.id,
        name: product.license_policy.name,
        license_type: product.license_policy.license_type,
        max_activations: product.license_policy.max_activations,
        max_downloads: product.license_policy.max_downloads,
        allow_offline: product.license_policy.allow_offline,
        offline_grace_hours: product.license_policy.offline_grace_hours,
        transferable: product.license_policy.transferable,
      },
      metadata: input.metadata ?? null,
    })
    return new StepResponse(entitlement, entitlement.id)
  },
  async (id, { container }) => {
    if (!id) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.deleteEntitlements(id)
  }
)
