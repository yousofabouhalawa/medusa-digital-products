import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { createDownloadGrantWorkflow } from "../../../../../../../workflows/create-download-grant"
import { CreateDownloadGrantSchema } from "../../../../../../validators"

export async function POST(req: AuthenticatedMedusaRequest<CreateDownloadGrantSchema>, res: MedusaResponse) {
  const { result } = await createDownloadGrantWorkflow(req.scope).run({
    input: {
      entitlement_id: req.params.id,
      asset_id: req.validatedBody.asset_id,
      ttl_seconds: req.validatedBody.ttl_seconds,
      actor_type: "customer",
      customer_id: req.auth_context.actor_id,
    },
  })
  return res.status(201).json({ download_token: result.token, expires_at: result.grant.expires_at })
}
