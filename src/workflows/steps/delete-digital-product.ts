import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"

export const deleteDigitalProductStep = createStep(
  "delete-digital-product",
  async (input: { id: string }, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const product = await service.retrieveDigitalProduct(input.id)
    await service.softDeleteDigitalProducts(input.id)
    return new StepResponse(product, input.id)
  },
  async (id, { container }) => {
    if (!id) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.restoreDigitalProducts(id)
  }
)
