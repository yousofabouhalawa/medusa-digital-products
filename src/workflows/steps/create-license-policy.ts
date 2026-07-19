import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"

export type CreateLicensePolicyInput = {
  name: string
  license_type: "perpetual" | "time_limited" | "subscription" | "trial"
  validity_days?: number | null
  max_activations?: number
  max_downloads?: number | null
  allow_offline?: boolean
  offline_grace_hours?: number
  transferable?: boolean
  metadata?: Record<string, unknown> | null
}

export const createLicensePolicyStep = createStep(
  "create-license-policy",
  async (input: CreateLicensePolicyInput, { container }) => {
    if (input.license_type !== "perpetual" && (!input.validity_days || input.validity_days < 1)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "A non-perpetual policy requires validity_days greater than zero")
    }
    if ((input.max_activations ?? 1) < 1 || (input.max_downloads !== null && (input.max_downloads ?? 1) < 1)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Activation and download limits must be positive")
    }

    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const policy = await service.createLicensePolicies({ ...input })
    return new StepResponse(policy, policy.id)
  },
  async (id, { container }) => {
    if (!id) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.deleteLicensePolicies(id)
  }
)
