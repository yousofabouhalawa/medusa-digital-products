import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { consumeDownloadGrantStep } from "./steps/consume-download-grant"
import { retrieveFileUrlStep } from "./steps/retrieve-file-url"

export const redeemDownloadWorkflow = createWorkflow(
  "redeem-download",
  function (input: { token: string }) {
    const consumed = consumeDownloadGrantStep(input)
    const fileInput = transform({ consumed }, ({ consumed }) => ({ file_id: consumed.file_id }))
    return new WorkflowResponse(retrieveFileUrlStep(fileInput))
  }
)
