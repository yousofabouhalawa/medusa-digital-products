import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"
import { hashCredential, hashDeviceId, normalizeLicenseKey } from "../../utils/credentials"

export type ValidateLicenseResult = {
  valid: boolean
  reason?: string
  license_id?: string
  entitlement_id?: string
  expires_at?: Date | null
  activation_limit?: number
}

export const validateLicenseStep = createStep<
  { license_key: string; device_id?: string },
  ValidateLicenseResult,
  undefined
>(
  "validate-license",
  async (input: { license_key: string; device_id?: string }, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const licenses = await service.listLicenses(
      { key_hash: hashCredential(normalizeLicenseKey(input.license_key)) },
      { relations: ["entitlement", "activations"] }
    )
    if (!licenses.length) return new StepResponse({ valid: false, reason: "not_found" })

    const license = licenses[0]
    const now = new Date()
    if (license.status !== "active" || license.entitlement.status !== "active") {
      return new StepResponse({ valid: false, reason: "inactive" })
    }
    if (license.expires_at && new Date(license.expires_at) <= now) {
      return new StepResponse({ valid: false, reason: "expired", expires_at: license.expires_at })
    }
    if (input.device_id) {
      const deviceHash = hashDeviceId(input.device_id)
      const activation = license.activations.find((item) => item.device_id_hash === deviceHash && !item.deactivated_at)
      if (!activation) throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Device is not activated for this license")
    }

    return new StepResponse({
      valid: true,
      license_id: license.id,
      entitlement_id: license.entitlement_id,
      expires_at: license.expires_at,
      activation_limit: license.activation_limit,
    })
  }
)
