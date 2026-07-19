import { model } from "@medusajs/framework/utils"

const AuditEvent = model
  .define("digital_audit_event", {
    id: model.id({ prefix: "daudit" }).primaryKey(),
    action: model.text(),
    entity_type: model.text(),
    entity_id: model.text(),
    actor_type: model.enum(["system", "admin", "customer", "license_client"]),
    actor_id: model.text().nullable(),
    data: model.json().nullable(),
    occurred_at: model.dateTime(),
  })
  .indexes([
    { name: "IDX_digital_audit_entity", on: ["entity_type", "entity_id", "occurred_at"], unique: false, where: "deleted_at IS NULL" },
  ])

export default AuditEvent
