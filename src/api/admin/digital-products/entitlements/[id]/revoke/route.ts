import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { revokeEntitlementWorkflow } from "../../../../../../workflows/revoke-entitlement"
import { RevokeEntitlementSchema } from "../../../../../validators"

export async function POST(req: AuthenticatedMedusaRequest<RevokeEntitlementSchema>, res: MedusaResponse) {
  const { result } = await revokeEntitlementWorkflow(req.scope).run({
    input: {
      id: req.params.id,
      reason: req.validatedBody.reason,
      actor_type: "admin",
      actor_id: req.auth_context.actor_id,
    },
  })
  return res.json({ entitlement: result })
}
