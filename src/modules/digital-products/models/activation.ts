import { model } from "@medusajs/framework/utils"
import License from "./license"

const Activation = model
  .define("digital_license_activation", {
    id: model.id({ prefix: "dact" }).primaryKey(),
    device_id_hash: model.text(),
    device_label: model.text().nullable(),
    last_seen_at: model.dateTime(),
    deactivated_at: model.dateTime().nullable(),
    metadata: model.json().nullable(),
    license: model.belongsTo(() => License, { mappedBy: "activations" }),
  })
  .indexes([
    { name: "IDX_digital_activation_device", on: ["license_id", "device_id_hash"], unique: true, where: "deleted_at IS NULL" },
    { name: "IDX_digital_activation_active", on: ["license_id", "deactivated_at"], unique: false, where: "deleted_at IS NULL" },
  ])

export default Activation
