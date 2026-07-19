import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"

export const expireEntitlementsStep = createStep(
  "expire-entitlements",
  async (_input: Record<string, never>, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const items = await service.listEntitlements({ status: "active", expires_at: { $lte: new Date() } })
    if (items.length) await service.updateEntitlements(items.map((item) => ({ id: item.id, status: "expired" as const })))
    return new StepResponse(items.length, items.map((item) => item.id))
  },
  async (ids, { container }) => {
    if (!ids?.length) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.updateEntitlements(ids.map((id) => ({ id, status: "active" as const })))
  }
)
