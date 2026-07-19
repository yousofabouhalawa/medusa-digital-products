import { Modules } from "@medusajs/framework/utils"
import { dismissRemoteLinkStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../modules/digital-products"
import { deleteDigitalProductStep } from "./steps/delete-digital-product"
import { recordAuditEventStep } from "./steps/record-audit-event"

export const deleteDigitalProductWorkflow = createWorkflow(
  "delete-digital-product",
  function (input: { id: string; product_variant_id: string; actor_id?: string | null }) {
    const links = transform({ input }, ({ input }) => [{
      [DIGITAL_PRODUCTS_MODULE]: { digital_product_id: input.id },
      [Modules.PRODUCT]: { product_variant_id: input.product_variant_id },
    }])
    dismissRemoteLinkStep(links)
    const product = deleteDigitalProductStep(input)
    const audit = transform({ input }, ({ input }) => ({
      action: "digital_product.deleted",
      entity_type: "digital_product",
      entity_id: input.id,
      actor_type: "admin" as const,
      actor_id: input.actor_id,
    }))
    recordAuditEventStep(audit)
    return new WorkflowResponse(product)
  }
)
