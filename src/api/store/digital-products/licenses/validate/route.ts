import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { validateLicenseWorkflow } from "../../../../../workflows/validate-license"
import { ValidateLicenseSchema } from "../../../../validators"

export async function POST(req: MedusaRequest<ValidateLicenseSchema>, res: MedusaResponse) {
  const { result } = await validateLicenseWorkflow(req.scope).run({ input: req.validatedBody })
  return res.json(result)
}
