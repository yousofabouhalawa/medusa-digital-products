import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createDownloadGrantStep, CreateDownloadGrantInput } from "./steps/create-download-grant"

export const createDownloadGrantWorkflow = createWorkflow(
  "create-download-grant",
  function (input: CreateDownloadGrantInput) {
    return new WorkflowResponse(createDownloadGrantStep(input))
  }
)
