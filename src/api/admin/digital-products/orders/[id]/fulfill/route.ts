import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { fulfillDigitalOrderWorkflow } from "../../../../../../workflows/fulfill-digital-order"

export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { result } = await fulfillDigitalOrderWorkflow(req.scope).run({
    input: { order_id: req.params.id },
  })
  return res.json(result)
}
