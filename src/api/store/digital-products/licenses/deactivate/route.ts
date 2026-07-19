import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { deactivateLicenseWorkflow } from "../../../../../workflows/deactivate-license"
import { DeactivateLicenseSchema } from "../../../../validators"

export async function POST(req: MedusaRequest<DeactivateLicenseSchema>, res: MedusaResponse) {
  const { result } = await deactivateLicenseWorkflow(req.scope).run({ input: req.validatedBody })
  return res.json({ activation: result })
}
