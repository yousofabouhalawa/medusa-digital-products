import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { deactivateLicenseStep } from "./steps/deactivate-license"

export const deactivateLicenseWorkflow = createWorkflow(
  "deactivate-license",
  function (input: { license_key: string; device_id: string }) {
    return new WorkflowResponse(deactivateLicenseStep(input))
  }
)
