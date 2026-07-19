import { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { DIGITAL_PRODUCTS_MODULE } from "../modules/digital-products"
import DigitalProductsModuleService from "../modules/digital-products/service"
import { revokeEntitlementWorkflow } from "../workflows/revoke-entitlement"

export default async function orderCanceledHandler({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)

  try {
    const entitlements = await service.listEntitlements({ order_id: data.id, status: ["active", "suspended"] })
    for (const entitlement of entitlements) {
      await revokeEntitlementWorkflow(container).run({
        input: { id: entitlement.id, reason: "Order canceled", actor_type: "system" },
      })
    }
  } catch (error) {
    logger.error(`Failed to revoke digital entitlements for canceled order ${data.id}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export const config: SubscriberConfig = { event: "order.canceled" }
