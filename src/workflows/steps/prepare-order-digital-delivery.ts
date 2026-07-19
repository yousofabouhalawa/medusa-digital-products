import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"

export type PrepareOrderDigitalDeliveryInput = { order_id: string }

export type DigitalDeliveryProduct = {
  id: string
  title: string
  order_line_item_id: string
  quantity: number
  policy: {
    id: string
    name: string
    license_type: string
    validity_days?: number | null
    max_activations: number
    max_downloads?: number | null
    allow_offline: boolean
    offline_grace_hours: number
    transferable: boolean
  }
  assets: Array<{ id: string; file_name: string }>
}

export type PreparedOrderDigitalDelivery = {
  order_id: string
  email: string
  customer_id: string | null
  shipping_option_id: string | null
  products: DigitalDeliveryProduct[]
  fulfillment_items: Array<{ id: string; quantity: number }>
  has_digital_items: boolean
  already_delivered: boolean
}

export const prepareOrderDigitalDeliveryStep = createStep(
  "prepare-order-digital-delivery",
  async (input: PrepareOrderDigitalDeliveryInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const { data: orders } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "email",
        "customer_id",
        "items.*",
        "items.detail.*",
        "shipping_methods.shipping_option_id",
        "shipping_methods.data",
        "fulfillments.id",
        "fulfillments.delivered_at",
        "fulfillments.metadata",
      ],
      filters: { id: input.order_id },
    })

    if (!orders.length) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Order ${input.order_id} was not found`)
    }

    const order = orders[0]
    const products: DigitalDeliveryProduct[] = []

    for (const item of order.items ?? []) {
      if (!item.variant_id) continue
      const quantity = Number(item.quantity ?? item.detail?.quantity)
      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `Order line item ${item.id} has an invalid quantity`
        )
      }
      const matches = await service.listDigitalProducts(
        { product_variant_id: item.variant_id, status: "active", auto_grant: true },
        { relations: ["license_policy", "assets"] }
      )

      for (const product of matches) {
        const policy = product.license_policy
        products.push({
          id: product.id,
          title: product.title,
          order_line_item_id: item.id,
          quantity,
          policy: {
            id: policy.id,
            name: policy.name,
            license_type: policy.license_type,
            validity_days: policy.validity_days,
            max_activations: policy.max_activations,
            max_downloads: policy.max_downloads,
            allow_offline: policy.allow_offline,
            offline_grace_hours: policy.offline_grace_hours,
            transferable: policy.transferable,
          },
          assets: (product.assets ?? [])
            .filter((asset) => asset.status === "active")
            .sort((left, right) => left.sort_order - right.sort_order)
            .map((asset) => ({ id: asset.id, file_name: asset.file_name })),
        })
      }
    }

    const alreadyDelivered = (order.fulfillments ?? []).some(
      (fulfillment: { delivered_at?: string | Date | null; metadata?: Record<string, unknown> | null }) =>
        Boolean(fulfillment.delivered_at) &&
        (fulfillment.metadata as Record<string, unknown> | null)?.digital_products_delivery === true
    )
    const digitalShippingMethod = (order.shipping_methods ?? []).find(
      (method: { data?: Record<string, unknown> | null }) => method.data?.delivery_type === "digital"
    )
    if (products.length && !alreadyDelivered && !digitalShippingMethod?.shipping_option_id) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "The order has digital products but no shipping method from the digital-products fulfillment provider"
      )
    }

    return new StepResponse<PreparedOrderDigitalDelivery>({
      order_id: order.id,
      email: order.email,
      customer_id: order.customer_id ?? null,
      shipping_option_id: digitalShippingMethod?.shipping_option_id ?? null,
      products,
      fulfillment_items: products.map((product) => ({
        id: product.order_line_item_id,
        quantity: product.quantity,
      })),
      has_digital_items: products.length > 0,
      already_delivered: alreadyDelivered,
    })
  }
)
