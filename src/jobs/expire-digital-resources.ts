import { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { expireDigitalResourcesWorkflow } from "../workflows/expire-digital-resources"

export default async function expireDigitalResourcesJob(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  try {
    const { result } = await expireDigitalResourcesWorkflow(container).run({ input: {} })
    logger.info(`Digital resource expiry complete: ${JSON.stringify(result)}`)
  } catch (error) {
    logger.error(`Digital resource expiry failed: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export const config = {
  name: "expire-digital-products-resources",
  schedule: "15 * * * *",
}
