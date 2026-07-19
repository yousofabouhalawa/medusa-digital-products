import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { DIGITAL_PRODUCTS_MODULE } from "../../../../modules/digital-products"
import DigitalProductsModuleService from "../../../../modules/digital-products/service"
import { grantEntitlementWorkflow } from "../../../../workflows/grant-entitlement"
import { GrantEntitlementSchema } from "../../../validators"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: DigitalProductsModuleService = req.scope.resolve(DIGITAL_PRODUCTS_MODULE)
  const { limit = 20, offset = 0, status, order_id, customer_id } = req.validatedQuery as {
    limit?: number
    offset?: number
    status?: "active" | "suspended" | "revoked" | "expired"
    order_id?: string
    customer_id?: string
  }
  const [entitlements, count] = await service.listAndCountEntitlements(
    { ...(status ? { status } : {}), ...(order_id ? { order_id } : {}), ...(customer_id ? { customer_id } : {}) },
    { take: limit, skip: offset, order: { created_at: "DESC" }, relations: ["digital_product", "licenses"] }
  )
  return res.json({ entitlements, count, limit, offset })
}

export async function POST(req: AuthenticatedMedusaRequest<GrantEntitlementSchema>, res: MedusaResponse) {
  const { result } = await grantEntitlementWorkflow(req.scope).run({
    input: { ...req.validatedBody, actor_type: "admin", actor_id: req.auth_context.actor_id },
  })
  return res.status(201).json({ entitlement: result })
}
