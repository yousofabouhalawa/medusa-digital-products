import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"
import { generateLicenseKey, hashCredential } from "../../utils/credentials"

export type IssueLicenseInput = {
  entitlement_id: string
  actor_type: "admin" | "customer"
  actor_id?: string | null
}

export const issueLicenseStep = createStep(
  "issue-license",
  async (input: IssueLicenseInput, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const entitlement = await service.retrieveEntitlement(input.entitlement_id)
    if (input.actor_type === "customer" && entitlement.customer_id !== input.actor_id) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Entitlement does not belong to this customer")
    }
    const now = new Date()
    if (entitlement.status !== "active" || (entitlement.expires_at && new Date(entitlement.expires_at) <= now)) {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "The entitlement is not active")
    }

    const existing = await service.listLicenses({ entitlement_id: input.entitlement_id })
    if (existing.length >= entitlement.quantity) {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "All licenses for this entitlement have already been issued")
    }

    const key = generateLicenseKey()
    const snapshot = entitlement.policy_snapshot as { max_activations?: number }
    const license = await service.createLicenses({
      entitlement_id: input.entitlement_id,
      key_hash: hashCredential(key),
      key_prefix: key.slice(0, 9),
      status: "active",
      activation_limit: snapshot.max_activations ?? 1,
      expires_at: entitlement.expires_at,
      metadata: null,
    })
    return new StepResponse({ license, license_key: key }, license.id)
  },
  async (id, { container }) => {
    if (!id) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.deleteLicenses(id)
  }
)
