import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"
import { hashCredential, hashDeviceId, normalizeLicenseKey } from "../../utils/credentials"

export type ActivateLicenseInput = {
  license_key: string
  device_id: string
  device_label?: string | null
  metadata?: Record<string, unknown> | null
}

type ActivateLicenseResult = {
  license_id: string
  activation: { id: string }
  expires_at: Date | null
}

type ActivateLicenseCompensation = {
  id: string
  created: boolean
  previous: null | {
    id: string
    device_label: string | null
    last_seen_at: Date
    deactivated_at: Date | null
    metadata: Record<string, unknown> | null
  }
}

export const activateLicenseStep = createStep<ActivateLicenseInput, ActivateLicenseResult, ActivateLicenseCompensation>(
  "activate-license",
  async (input: ActivateLicenseInput, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const keyHash = hashCredential(normalizeLicenseKey(input.license_key))
    const licenses = await service.listLicenses({ key_hash: keyHash }, { relations: ["entitlement", "activations"] })
    if (!licenses.length) throw new MedusaError(MedusaError.Types.NOT_FOUND, "License not found")

    const license = licenses[0]
    const now = new Date()
    if (license.status !== "active" || license.entitlement.status !== "active") {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "License is not active")
    }
    if (license.expires_at && new Date(license.expires_at) <= now) {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "License has expired")
    }

    const deviceHash = hashDeviceId(input.device_id)
    const existing = license.activations.find((activation) => activation.device_id_hash === deviceHash)
    if (existing) {
      const updated = await service.updateActivations({
        id: existing.id,
        device_label: input.device_label ?? existing.device_label,
        last_seen_at: now,
        deactivated_at: null,
        metadata: input.metadata ?? existing.metadata,
      })
      return new StepResponse(
        { license_id: license.id, activation: updated, expires_at: license.expires_at },
        {
          id: existing.id,
          created: false,
          previous: {
            id: existing.id,
            device_label: existing.device_label,
            last_seen_at: existing.last_seen_at,
            deactivated_at: existing.deactivated_at,
            metadata: existing.metadata,
          },
        }
      )
    }

    const activeCount = license.activations.filter((activation) => !activation.deactivated_at).length
    if (activeCount >= license.activation_limit) {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "License activation limit reached")
    }
    const activation = await service.createActivations({
      license_id: license.id,
      device_id_hash: deviceHash,
      device_label: input.device_label ?? null,
      last_seen_at: now,
      deactivated_at: null,
      metadata: input.metadata ?? null,
    })
    return new StepResponse(
      { license_id: license.id, activation, expires_at: license.expires_at },
      { id: activation.id, created: true, previous: null }
    )
  },
  async (compensation, { container }) => {
    if (!compensation) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    if (compensation.created) await service.deleteActivations(compensation.id)
    if (!compensation.created && compensation.previous) await service.updateActivations(compensation.previous)
  }
)
