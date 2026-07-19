import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"
import { hashCredential, hashDeviceId, normalizeLicenseKey } from "../../utils/credentials"

export const deactivateLicenseStep = createStep(
  "deactivate-license",
  async (input: { license_key: string; device_id: string }, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const licenses = await service.listLicenses(
      { key_hash: hashCredential(normalizeLicenseKey(input.license_key)) },
      { relations: ["activations"] }
    )
    if (!licenses.length) throw new MedusaError(MedusaError.Types.NOT_FOUND, "License not found")
    const activation = licenses[0].activations.find((item) => item.device_id_hash === hashDeviceId(input.device_id) && !item.deactivated_at)
    if (!activation) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Active device activation not found")

    const updated = await service.updateActivations({ id: activation.id, deactivated_at: new Date() })
    return new StepResponse(updated, {
      id: activation.id,
      deactivated_at: activation.deactivated_at,
      last_seen_at: activation.last_seen_at,
      device_label: activation.device_label,
      metadata: activation.metadata,
    })
  },
  async (previous, { container }) => {
    if (!previous) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.updateActivations(previous)
  }
)
