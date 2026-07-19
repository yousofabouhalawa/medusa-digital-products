import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { activateLicenseStep, ActivateLicenseInput } from "./steps/activate-license"
import { recordAuditEventStep } from "./steps/record-audit-event"

export const activateLicenseWorkflow = createWorkflow(
  "activate-license",
  function (input: ActivateLicenseInput) {
    const result = activateLicenseStep(input)
    const audit = transform({ result }, ({ result }) => ({
      action: "license.activated",
      entity_type: "license",
      entity_id: result.license_id,
      actor_type: "license_client" as const,
      data: { activation_id: result.activation.id },
    }))
    recordAuditEventStep(audit)
    return new WorkflowResponse(result)
  }
)
