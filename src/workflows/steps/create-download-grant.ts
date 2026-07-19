import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"
import { generateDownloadToken, hashCredential } from "../../utils/credentials"

export type CreateDownloadGrantInput = {
  entitlement_id: string
  asset_id: string
  customer_id?: string
  actor_type: "admin" | "customer"
  ttl_seconds?: number
}

export const createDownloadGrantStep = createStep(
  "create-download-grant",
  async (input: CreateDownloadGrantInput, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const entitlement = await service.retrieveEntitlement(input.entitlement_id)
    if (input.actor_type === "customer" && entitlement.customer_id !== input.customer_id) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Entitlement does not belong to this customer")
    }
    const now = new Date()
    if (entitlement.status !== "active" || (entitlement.expires_at && new Date(entitlement.expires_at) <= now)) {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "Entitlement is not active")
    }
    const asset = await service.retrieveDigitalAsset(input.asset_id)
    if (asset.digital_product_id !== entitlement.digital_product_id || asset.status !== "active") {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Asset is not available for this entitlement")
    }

    const snapshot = entitlement.policy_snapshot as { max_downloads?: number | null }
    if (snapshot.max_downloads) {
      const grants = await service.listDownloadGrants({ entitlement_id: entitlement.id, asset_id: asset.id })
      const uses = grants.reduce((sum, grant) => sum + grant.use_count, 0)
      if (uses >= snapshot.max_downloads) throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "Download limit reached")
    }

    const token = generateDownloadToken()
    const grant = await service.createDownloadGrants({
      entitlement_id: entitlement.id,
      asset_id: asset.id,
      token_hash: hashCredential(token),
      status: "issued",
      expires_at: new Date(now.getTime() + Math.min(input.ttl_seconds ?? 300, 3600) * 1000),
      max_uses: 1,
      use_count: 0,
      last_used_at: null,
      metadata: null,
    })
    return new StepResponse({ grant, token }, grant.id)
  },
  async (id, { container }) => {
    if (!id) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.deleteDownloadGrants(id)
  }
)
