import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { redeemDownloadWorkflow } from "../../../../../workflows/redeem-download"
import { RedeemDownloadSchema } from "../../../../validators"

export async function POST(req: MedusaRequest<RedeemDownloadSchema>, res: MedusaResponse) {
  const { result } = await redeemDownloadWorkflow(req.scope).run({ input: req.validatedBody })
  res.setHeader("Cache-Control", "no-store")
  return res.json(result)
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const token = String(req.validatedQuery.token)
  const { result } = await redeemDownloadWorkflow(req.scope).run({ input: { token } })
  res.setHeader("Cache-Control", "no-store")
  res.setHeader("Referrer-Policy", "no-referrer")
  return res.redirect(303, result.url)
}
