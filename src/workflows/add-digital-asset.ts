import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { addDigitalAssetStep, AddDigitalAssetInput } from "./steps/add-digital-asset"
import { recordAuditEventStep } from "./steps/record-audit-event"

export type AddDigitalAssetWorkflowInput = AddDigitalAssetInput & { actor_id?: string | null }

export const addDigitalAssetWorkflow = createWorkflow(
  "add-digital-asset",
  function (input: AddDigitalAssetWorkflowInput) {
    const asset = addDigitalAssetStep(input)
    const audit = transform({ input, asset }, ({ input, asset }) => ({
      action: "digital_asset.created",
      entity_type: "digital_asset",
      entity_id: asset.id,
      actor_type: "admin" as const,
      actor_id: input.actor_id,
    }))
    recordAuditEventStep(audit)
    return new WorkflowResponse(asset)
  }
)
