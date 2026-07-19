import {
  createOrderFulfillmentWorkflow,
  markOrderFulfillmentAsDeliveredWorkflow,
} from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createOrderDownloadGrantsStep } from "./steps/create-order-download-grants"
import { grantOrderEntitlementsStep } from "./steps/grant-order-entitlements"
import { issueOrderLicensesStep } from "./steps/issue-order-licenses"
import { prepareOrderDigitalDeliveryStep } from "./steps/prepare-order-digital-delivery"
import { recordAuditEventStep } from "./steps/record-audit-event"
import { sendOrderDigitalDeliveryStep } from "./steps/send-order-digital-delivery"

export type FulfillDigitalOrderWorkflowInput = { order_id: string }

export const fulfillDigitalOrderWorkflow = createWorkflow(
  "fulfill-digital-order",
  function (input: FulfillDigitalOrderWorkflowInput) {
    const prepared = prepareOrderDigitalDeliveryStep(input)
    const delivery = when(
      "deliver-digital-order-items",
      { prepared },
      ({ prepared }) => prepared.has_digital_items && !prepared.already_delivered
    ).then(() => {
      const entitlementResult = grantOrderEntitlementsStep(prepared)
      const licenseDelivery = issueOrderLicensesStep({ prepared, entitlement_result: entitlementResult })
      const downloadDelivery = createOrderDownloadGrantsStep({ prepared, entitlement_result: entitlementResult })
      const fulfillmentInput = transform({ prepared }, ({ prepared }) => ({
        order_id: prepared.order_id,
        items: prepared.fulfillment_items,
        no_notification: true,
        requires_shipping: false,
        shipping_option_id: prepared.shipping_option_id!,
        metadata: { digital_products_delivery: true },
      }))
      const fulfillment = createOrderFulfillmentWorkflow.runAsStep({ input: fulfillmentInput })
      const deliveryInput = transform({ prepared, fulfillment }, ({ prepared, fulfillment }) => ({
        orderId: prepared.order_id,
        fulfillmentId: fulfillment.id,
        no_notification: true,
      }))
      markOrderFulfillmentAsDeliveredWorkflow.runAsStep({ input: deliveryInput })
      const auditInput = transform(
        { prepared, fulfillment },
        ({ prepared, fulfillment }) => ({
          action: "order.digital_delivered",
          entity_type: "order",
          entity_id: prepared.order_id,
          actor_type: "system" as const,
          data: {
            fulfillment_id: fulfillment.id,
            product_count: prepared.products.length,
          },
        })
      )
      recordAuditEventStep(auditInput)
      const notification = sendOrderDigitalDeliveryStep({
        prepared,
        license_delivery: licenseDelivery,
        download_delivery: downloadDelivery,
      })
      return transform(
        { fulfillment, entitlementResult, licenseDelivery, downloadDelivery, notification },
        (result) => result
      )
    })

    const result = transform({ prepared, delivery }, ({ prepared, delivery }) => ({
      delivered: Boolean(delivery),
      order_id: prepared.order_id,
      delivery: delivery ?? null,
    }))
    return new WorkflowResponse(result)
  }
)
