import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createLicensePolicyStep, CreateLicensePolicyInput } from "./steps/create-license-policy"
import { recordAuditEventStep } from "./steps/record-audit-event"

export type CreateLicensePolicyWorkflowInput = CreateLicensePolicyInput & { actor_id?: string | null }

export const createLicensePolicyWorkflow = createWorkflow(
  "create-license-policy",
  function (input: CreateLicensePolicyWorkflowInput) {
    const policy = createLicensePolicyStep(input)
    const audit = transform({ input, policy }, ({ input, policy }) => ({
      action: "license_policy.created",
      entity_type: "license_policy",
      entity_id: policy.id,
      actor_type: "admin" as const,
      actor_id: input.actor_id,
    }))
    recordAuditEventStep(audit)
    return new WorkflowResponse(policy)
  }
)
