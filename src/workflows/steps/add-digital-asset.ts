import { Modules, MedusaError } from "@medusajs/framework/utils"
import { IFileModuleService } from "@medusajs/framework/types"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"

export type AddDigitalAssetInput = {
  digital_product_id: string
  file_id: string
  file_name: string
  mime_type?: string | null
  byte_size?: number | null
  version?: string
  checksum?: string | null
  sort_order?: number
  metadata?: Record<string, unknown> | null
}

export const addDigitalAssetStep = createStep(
  "add-digital-asset",
  async (input: AddDigitalAssetInput, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const product = await service.retrieveDigitalProduct(input.digital_product_id)
    if (product.status === "archived") {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, "Assets cannot be added to an archived digital product")
    }

    const fileService: IFileModuleService = container.resolve(Modules.FILE)
    await fileService.retrieveFile(input.file_id)
    const asset = await service.createDigitalAssets({
      ...input,
      digital_product_id: input.digital_product_id,
      version: input.version ?? "1.0.0",
      status: "active",
      sort_order: input.sort_order ?? 0,
      metadata: input.metadata ?? null,
    })
    return new StepResponse(asset, asset.id)
  },
  async (id, { container }) => {
    if (!id) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.deleteDigitalAssets(id)
  }
)
