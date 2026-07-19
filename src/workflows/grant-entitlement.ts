import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { grantEntitlementStep, GrantEntitlementInput } from "./steps/grant-entitlement"
import { recordAuditEventStep } from "./steps/record-audit-event"

export type GrantEntitlementWorkflowInput = GrantEntitlementInput & {
  actor_type?: "system" | "admin"
  actor_id?: string | null
}

export const grantEntitlementWorkflow = createWorkflow(
  "grant-entitlement",
  function (input: GrantEntitlementWorkflowInput) {
    const entitlement = grantEntitlementStep(input)
    const audit = transform({ input, entitlement }, ({ input, entitlement }) => ({
      action: "entitlement.granted",
      entity_type: "entitlement",
      entity_id: entitlement.id,
      actor_type: input.actor_type ?? "system",
      actor_id: input.actor_id,
      data: { order_id: input.order_id ?? null },
    }))
    recordAuditEventStep(audit)
    return new WorkflowResponse(entitlement)
  }
)
