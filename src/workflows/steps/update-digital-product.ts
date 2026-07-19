import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"

export type UpdateDigitalProductInput = {
  id: string
  title?: string
  handle?: string
  license_policy_id?: string
  status?: "draft" | "active" | "archived"
  auto_grant?: boolean
  metadata?: Record<string, unknown> | null
}

export const updateDigitalProductStep = createStep(
  "update-digital-product",
  async (input: UpdateDigitalProductInput, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const current = await service.retrieveDigitalProduct(input.id)
    const previous = {
      id: current.id,
      title: current.title,
      handle: current.handle,
      status: current.status,
      auto_grant: current.auto_grant,
      metadata: current.metadata,
      license_policy_id: current.license_policy_id,
    }
    if (input.license_policy_id) await service.retrieveLicensePolicy(input.license_policy_id)
    const product = await service.updateDigitalProducts(input)
    return new StepResponse(product, previous)
  },
  async (previous, { container }) => {
    if (!previous) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.updateDigitalProducts(previous)
  }
)
