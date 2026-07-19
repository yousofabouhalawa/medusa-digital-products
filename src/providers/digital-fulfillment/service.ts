import { AbstractFulfillmentProviderService, MedusaError } from "@medusajs/framework/utils"
import type {
  CalculatedShippingOptionPrice,
  CreateFulfillmentResult,
  FulfillmentOption,
  ValidateFulfillmentDataContext,
} from "@medusajs/framework/types"

export class DigitalFulfillmentService extends AbstractFulfillmentProviderService {
  static identifier = "digital-products"

  async getFulfillmentOptions(): Promise<FulfillmentOption[]> {
    return [{ id: "digital-delivery", name: "Digital delivery" }]
  }

  async validateFulfillmentData(
    optionData: Record<string, unknown>,
    data: Record<string, unknown>,
    _context: ValidateFulfillmentDataContext
  ) {
    return { ...optionData, ...data, delivery_type: "digital" }
  }

  async validateOption(data: Record<string, unknown>) {
    return !data.id || data.id === "digital-delivery"
  }

  async canCalculate() {
    return false
  }

  async calculatePrice(): Promise<CalculatedShippingOptionPrice> {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "Digital delivery uses a fixed, zero-priced shipping option"
    )
  }

  async createFulfillment(): Promise<CreateFulfillmentResult> {
    return { data: { delivery_type: "digital" }, labels: [] }
  }

  async cancelFulfillment() {
    return {}
  }

  async createReturnFulfillment(): Promise<CreateFulfillmentResult> {
    return { data: { delivery_type: "digital", is_return: true }, labels: [] }
  }
}
