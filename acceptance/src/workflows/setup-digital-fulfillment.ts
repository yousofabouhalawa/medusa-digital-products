import { Modules } from "@medusajs/framework/utils"
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  createFulfillmentSets,
  createRemoteLinkStep,
  createShippingOptionsWorkflow,
} from "@medusajs/medusa/core-flows"

type Input = {
  stock_location_id: string
  shipping_profile_id: string
  region_id: string
}

export const setupDigitalFulfillmentWorkflow = createWorkflow(
  "setup-digital-fulfillment",
  function (input: Input) {
    const fulfillmentSets = createFulfillmentSets([
      {
        name: "Digital delivery",
        type: "shipping",
        service_zones: [
          {
            name: "United States digital delivery",
            geo_zones: [{ type: "country", country_code: "us" }],
          },
        ],
      },
    ])
    const providerLink = transform({ input }, ({ input }) => [
      {
        [Modules.STOCK_LOCATION]: { stock_location_id: input.stock_location_id },
        [Modules.FULFILLMENT]: {
          fulfillment_provider_id: "digital-products_digital-products",
        },
      },
    ])
    createRemoteLinkStep(providerLink)

    const fulfillmentSetLink = transform(
      { input, fulfillmentSets },
      ({ input, fulfillmentSets }) => [
        {
          [Modules.STOCK_LOCATION]: { stock_location_id: input.stock_location_id },
          [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSets[0].id },
        },
      ]
    )
    createRemoteLinkStep(fulfillmentSetLink).config({ name: "acceptance-link-fulfillment-set" })

    const shippingOptions = transform(
      { input, fulfillmentSets },
      ({ input, fulfillmentSets }) => [
        {
          name: "Digital Delivery",
          price_type: "flat" as const,
          provider_id: "digital-products_digital-products",
          service_zone_id: fulfillmentSets[0].service_zones[0].id,
          shipping_profile_id: input.shipping_profile_id,
          data: { id: "digital-delivery" },
          type: {
            label: "Digital Delivery",
            description: "Instant delivery by email",
            code: "digital-delivery",
          },
          prices: [
            { currency_code: "usd", amount: 0 },
            { region_id: input.region_id, amount: 0 },
          ],
          rules: [
            { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
            { attribute: "is_return", value: "false", operator: "eq" as const },
          ],
        },
      ]
    )
    const createdOptions = createShippingOptionsWorkflow.runAsStep({ input: shippingOptions })
    return new WorkflowResponse({
      fulfillment_set: fulfillmentSets[0],
      shipping_options: createdOptions,
    })
  }
)
