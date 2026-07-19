import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { DIGITAL_PRODUCTS_MODULE } from "../../../../modules/digital-products"
import DigitalProductsModuleService from "../../../../modules/digital-products/service"
import { createLicensePolicyWorkflow } from "../../../../workflows/create-license-policy"
import { CreateLicensePolicySchema } from "../../../validators"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: DigitalProductsModuleService = req.scope.resolve(DIGITAL_PRODUCTS_MODULE)
  const { limit = 20, offset = 0 } = req.validatedQuery as { limit?: number; offset?: number }
  const [policies, count] = await service.listAndCountLicensePolicies({}, {
    take: limit,
    skip: offset,
    order: { created_at: "DESC" },
  })
  return res.json({ license_policies: policies, count, limit, offset })
}

export async function POST(req: AuthenticatedMedusaRequest<CreateLicensePolicySchema>, res: MedusaResponse) {
  const { result } = await createLicensePolicyWorkflow(req.scope).run({
    input: { ...req.validatedBody, actor_id: req.auth_context.actor_id },
  })
  return res.status(201).json({ license_policy: result })
}
