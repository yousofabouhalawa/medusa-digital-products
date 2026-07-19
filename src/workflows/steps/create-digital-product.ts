import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"

export type CreateDigitalProductInput = {
  title: string
  handle: string
  product_variant_id: string
  license_policy_id: string
  status?: "draft" | "active" | "archived"
  auto_grant?: boolean
  metadata?: Record<string, unknown> | null
}

export const createDigitalProductStep = createStep(
  "create-digital-product",
  async (input: CreateDigitalProductInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: variants } = await query.graph({
      entity: "product_variant",
      fields: ["id"],
      filters: { id: input.product_variant_id },
    })
    if (!variants.length) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Product variant not found")
    }

    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.retrieveLicensePolicy(input.license_policy_id)
    const product = await service.createDigitalProducts({
      title: input.title,
      handle: input.handle,
      product_variant_id: input.product_variant_id,
      status: input.status ?? "draft",
      auto_grant: input.auto_grant ?? true,
      metadata: input.metadata ?? null,
      license_policy_id: input.license_policy_id,
    })

    return new StepResponse(product, product.id)
  },
  async (id, { container }) => {
    if (!id) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.deleteDigitalProducts(id)
  }
)
