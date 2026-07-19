import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { DIGITAL_PRODUCTS_MODULE } from "../../../../../modules/digital-products"
import DigitalProductsModuleService from "../../../../../modules/digital-products/service"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: DigitalProductsModuleService = req.scope.resolve(DIGITAL_PRODUCTS_MODULE)
  const [entitlements, count] = await service.listAndCountEntitlements(
    { customer_id: req.auth_context.actor_id },
    { order: { created_at: "DESC" }, relations: ["digital_product", "digital_product.assets", "licenses"] }
  )
  return res.json({ entitlements, count })
}
