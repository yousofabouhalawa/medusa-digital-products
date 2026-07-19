import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { recordAuditEventStep } from "./steps/record-audit-event"
import { updateDigitalProductStep, UpdateDigitalProductInput } from "./steps/update-digital-product"

export type UpdateDigitalProductWorkflowInput = UpdateDigitalProductInput & { actor_id?: string | null }

export const updateDigitalProductWorkflow = createWorkflow(
  "update-digital-product",
  function (input: UpdateDigitalProductWorkflowInput) {
    const product = updateDigitalProductStep(input)
    const audit = transform({ input, product }, ({ input, product }) => ({
      action: "digital_product.updated",
      entity_type: "digital_product",
      entity_id: product.id,
      actor_type: "admin" as const,
      actor_id: input.actor_id,
    }))
    recordAuditEventStep(audit)
    return new WorkflowResponse(product)
  }
)
