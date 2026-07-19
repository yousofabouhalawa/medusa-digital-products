import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { DIGITAL_PRODUCTS_MODULE } from "../../../modules/digital-products"
import DigitalProductsModuleService from "../../../modules/digital-products/service"
import { createDigitalProductWorkflow } from "../../../workflows/create-digital-product"
import { CreateDigitalProductSchema } from "../../validators"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: DigitalProductsModuleService = req.scope.resolve(DIGITAL_PRODUCTS_MODULE)
  const { limit = 20, offset = 0, status } = req.validatedQuery as { limit?: number; offset?: number; status?: string }
  const [digitalProducts, count] = await service.listAndCountDigitalProducts(
    status ? { status: status as "draft" | "active" | "archived" } : {},
    { take: limit, skip: offset, order: { created_at: "DESC" }, relations: ["license_policy", "assets"] }
  )
  return res.json({ digital_products: digitalProducts, count, limit, offset })
}

export async function POST(req: AuthenticatedMedusaRequest<CreateDigitalProductSchema>, res: MedusaResponse) {
  const { result } = await createDigitalProductWorkflow(req.scope).run({
    input: { ...req.validatedBody, actor_id: req.auth_context.actor_id },
  })
  return res.status(201).json({ digital_product: result })
}
