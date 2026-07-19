import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { recordAuditEventStep } from "./steps/record-audit-event"
import { revokeEntitlementStep } from "./steps/revoke-entitlement"

export const revokeEntitlementWorkflow = createWorkflow(
  "revoke-entitlement",
  function (input: { id: string; reason: string; actor_type?: "system" | "admin"; actor_id?: string | null }) {
    const entitlement = revokeEntitlementStep(input)
    const audit = transform({ input }, ({ input }) => ({
      action: "entitlement.revoked",
      entity_type: "entitlement",
      entity_id: input.id,
      actor_type: input.actor_type ?? "admin",
      actor_id: input.actor_id,
      data: { reason: input.reason },
    }))
    recordAuditEventStep(audit)
    return new WorkflowResponse(entitlement)
  }
)
