import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { addDigitalAssetWorkflow } from "../../../../../workflows/add-digital-asset"
import { AddDigitalAssetSchema } from "../../../../validators"

export async function POST(req: AuthenticatedMedusaRequest<AddDigitalAssetSchema>, res: MedusaResponse) {
  const { result } = await addDigitalAssetWorkflow(req.scope).run({
    input: { digital_product_id: req.params.id, ...req.validatedBody, actor_id: req.auth_context.actor_id },
  })
  return res.status(201).json({ digital_asset: result })
}
