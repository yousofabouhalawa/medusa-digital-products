import { Modules } from "@medusajs/framework/utils"
import { createRemoteLinkStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../modules/digital-products"
import { createDigitalProductStep, CreateDigitalProductInput } from "./steps/create-digital-product"
import { recordAuditEventStep } from "./steps/record-audit-event"

export type CreateDigitalProductWorkflowInput = CreateDigitalProductInput & { actor_id?: string | null }

export const createDigitalProductWorkflow = createWorkflow(
  "create-digital-product",
  function (input: CreateDigitalProductWorkflowInput) {
    const product = createDigitalProductStep(input)
    const links = transform({ input, product }, ({ input, product }) => [{
      [DIGITAL_PRODUCTS_MODULE]: { digital_product_id: product.id },
      [Modules.PRODUCT]: { product_variant_id: input.product_variant_id },
    }])
    createRemoteLinkStep(links)
    const audit = transform({ input, product }, ({ input, product }) => ({
      action: "digital_product.created",
      entity_type: "digital_product",
      entity_id: product.id,
      actor_type: "admin" as const,
      actor_id: input.actor_id,
    }))
    recordAuditEventStep(audit)
    return new WorkflowResponse(product)
  }
)
