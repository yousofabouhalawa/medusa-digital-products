import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"
import { hashCredential } from "../../utils/credentials"

export const consumeDownloadGrantStep = createStep(
  "consume-download-grant",
  async (input: { token: string }, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const grants = await service.listDownloadGrants(
      { token_hash: hashCredential(input.token) },
      { relations: ["asset", "entitlement"] }
    )
    if (!grants.length) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Download grant not found")
    const grant = grants[0]
    const now = new Date()
    if (grant.status !== "issued" || new Date(grant.expires_at) <= now || grant.use_count >= grant.max_uses) {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "Download grant is expired or already consumed")
    }
    if (grant.entitlement.status !== "active") {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "Entitlement is not active")
    }

    await service.updateDownloadGrants({
      id: grant.id,
      status: grant.use_count + 1 >= grant.max_uses ? "consumed" : "issued",
      use_count: grant.use_count + 1,
      last_used_at: now,
    })
    return new StepResponse(
      { grant_id: grant.id, file_id: grant.asset.file_id },
      { id: grant.id, status: grant.status, use_count: grant.use_count, last_used_at: grant.last_used_at }
    )
  },
  async (previous, { container }) => {
    if (!previous) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.updateDownloadGrants(previous)
  }
)
