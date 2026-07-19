import { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { inspect } from "node:util"
import { fulfillDigitalOrderWorkflow } from "../workflows/fulfill-digital-order"

type OrderPlacedData = { id: string }

export default async function orderPlacedHandler({ event: { data }, container }: SubscriberArgs<OrderPlacedData>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  try {
    await fulfillDigitalOrderWorkflow(container).run({ input: { order_id: data.id } })
  } catch (error) {
    const details = error instanceof Error ? error.stack ?? error.message : inspect(error, { depth: 5 })
    logger.error(`Failed to fulfill digital order ${data.id}: ${details}`)
  }
}

export const config: SubscriberConfig = { event: "order.placed" }
