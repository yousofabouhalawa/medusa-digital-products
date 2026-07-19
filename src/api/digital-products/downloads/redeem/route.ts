import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { redeemDownloadWorkflow } from "../../../../workflows/redeem-download"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const token = String(req.validatedQuery.token)
  const { result } = await redeemDownloadWorkflow(req.scope).run({ input: { token } })
  res.setHeader("Cache-Control", "no-store")
  res.setHeader("Referrer-Policy", "no-referrer")
  return res.redirect(303, result.url)
}
