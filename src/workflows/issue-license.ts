import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { issueLicenseStep, IssueLicenseInput } from "./steps/issue-license"
import { recordAuditEventStep } from "./steps/record-audit-event"

export type IssueLicenseWorkflowInput = IssueLicenseInput

export const issueLicenseWorkflow = createWorkflow(
  "issue-license",
  function (input: IssueLicenseWorkflowInput) {
    const result = issueLicenseStep(input)
    const audit = transform({ input, result }, ({ input, result }) => ({
      action: "license.issued",
      entity_type: "license",
      entity_id: result.license.id,
      actor_type: input.actor_type,
      actor_id: input.actor_id,
    }))
    recordAuditEventStep(audit)
    return new WorkflowResponse(result)
  }
)
