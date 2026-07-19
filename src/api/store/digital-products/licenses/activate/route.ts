import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { activateLicenseWorkflow } from "../../../../../workflows/activate-license"
import { ActivateLicenseSchema } from "../../../../validators"

export async function POST(req: MedusaRequest<ActivateLicenseSchema>, res: MedusaResponse) {
  const { result } = await activateLicenseWorkflow(req.scope).run({ input: req.validatedBody })
  return res.json(result)
}
