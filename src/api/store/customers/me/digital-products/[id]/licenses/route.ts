import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { issueLicenseWorkflow } from "../../../../../../../workflows/issue-license"
import { IssueLicenseSchema } from "../../../../../../validators"

export async function POST(req: AuthenticatedMedusaRequest<IssueLicenseSchema>, res: MedusaResponse) {
  const { result } = await issueLicenseWorkflow(req.scope).run({
    input: {
      entitlement_id: req.params.id,
      actor_type: "customer",
      actor_id: req.auth_context.actor_id,
    },
  })
  return res.status(201).json(result)
}
