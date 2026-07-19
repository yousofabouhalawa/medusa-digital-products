import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { validateLicenseStep } from "./steps/validate-license"

export const validateLicenseWorkflow = createWorkflow(
  "validate-license",
  function (input: { license_key: string; device_id?: string }) {
    return new WorkflowResponse(validateLicenseStep(input))
  }
)
