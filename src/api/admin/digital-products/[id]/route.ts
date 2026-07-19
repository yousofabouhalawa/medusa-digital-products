import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { DIGITAL_PRODUCTS_MODULE } from "../../../../modules/digital-products"
import DigitalProductsModuleService from "../../../../modules/digital-products/service"
import { deleteDigitalProductWorkflow } from "../../../../workflows/delete-digital-product"
import { updateDigitalProductWorkflow } from "../../../../workflows/update-digital-product"
import { UpdateDigitalProductSchema } from "../../../validators"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: DigitalProductsModuleService = req.scope.resolve(DIGITAL_PRODUCTS_MODULE)
  const product = await service.retrieveDigitalProduct(req.params.id, {
    relations: ["license_policy", "assets"],
  })
  return res.json({ digital_product: product })
}

export async function POST(req: AuthenticatedMedusaRequest<UpdateDigitalProductSchema>, res: MedusaResponse) {
  const { result } = await updateDigitalProductWorkflow(req.scope).run({
    input: { id: req.params.id, ...req.validatedBody, actor_id: req.auth_context.actor_id },
  })
  return res.json({ digital_product: result })
}

export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: DigitalProductsModuleService = req.scope.resolve(DIGITAL_PRODUCTS_MODULE)
  const product = await service.retrieveDigitalProduct(req.params.id)
  await deleteDigitalProductWorkflow(req.scope).run({
    input: { id: product.id, product_variant_id: product.product_variant_id, actor_id: req.auth_context.actor_id },
  })
  return res.status(204).send()
}
