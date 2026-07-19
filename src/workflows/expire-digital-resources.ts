import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { expireDownloadGrantsStep } from "./steps/expire-download-grants"
import { expireEntitlementsStep } from "./steps/expire-entitlements"
import { expireLicensesStep } from "./steps/expire-licenses"

export const expireDigitalResourcesWorkflow = createWorkflow(
  "expire-digital-resources",
  function () {
    const entitlements = expireEntitlementsStep({})
    const licenses = expireLicensesStep({})
    const downloadGrants = expireDownloadGrantsStep({})
    const result = transform(
      { entitlements, licenses, downloadGrants },
      (data) => ({
        entitlements: data.entitlements,
        licenses: data.licenses,
        download_grants: data.downloadGrants,
      })
    )
    return new WorkflowResponse(result)
  }
)
