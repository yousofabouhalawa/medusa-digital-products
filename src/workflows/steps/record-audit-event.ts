import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DIGITAL_PRODUCTS_MODULE } from "../../modules/digital-products"
import DigitalProductsModuleService from "../../modules/digital-products/service"

export type RecordAuditEventInput = {
  action: string
  entity_type: string
  entity_id: string
  actor_type: "system" | "admin" | "customer" | "license_client"
  actor_id?: string | null
  data?: Record<string, unknown> | null
}

export const recordAuditEventStep = createStep(
  "record-audit-event",
  async (input: RecordAuditEventInput, { container }) => {
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    const event = await service.createAuditEvents({
      ...input,
      actor_id: input.actor_id ?? null,
      data: input.data ?? null,
      occurred_at: new Date(),
    })

    return new StepResponse(event, event.id)
  },
  async (id, { container }) => {
    if (!id) return
    const service: DigitalProductsModuleService = container.resolve(DIGITAL_PRODUCTS_MODULE)
    await service.deleteAuditEvents(id)
  }
)
