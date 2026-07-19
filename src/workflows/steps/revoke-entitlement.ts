import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"

export const revokeEntitlementStep = createStep(
  "revoke-entitlement",
  async (input: { id: string; reason: string }, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const current = await service.retrieveEntitlement(input.id)
    if (current.status === "revoked") return new StepResponse(current, null)
    if (!input.reason.trim()) throw new MedusaError(MedusaError.Types.INVALID_DATA, "A revocation reason is required")

    const entitlement = await service.updateEntitlements({
      id: input.id,
      status: "revoked",
      revoked_at: new Date(),
      revocation_reason: input.reason.trim(),
    })
    return new StepResponse(entitlement, {
      id: current.id,
      status: current.status,
      revoked_at: current.revoked_at,
      revocation_reason: current.revocation_reason,
    })
  },
  async (previous, { container }) => {
    if (!previous) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.updateEntitlements(previous)
  }
)
