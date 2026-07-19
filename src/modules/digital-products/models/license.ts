import { model } from "@medusajs/framework/utils"
import Activation from "./activation"
import Entitlement from "./entitlement"

const License = model
  .define("digital_license", {
    id: model.id({ prefix: "dlic" }).primaryKey(),
    key_hash: model.text(),
    key_prefix: model.text(),
    status: model.enum(["active", "suspended", "revoked", "expired"]).default("active"),
    activation_limit: model.number().default(1),
    expires_at: model.dateTime().nullable(),
    last_validated_at: model.dateTime().nullable(),
    metadata: model.json().nullable(),
    entitlement: model.belongsTo(() => Entitlement, { mappedBy: "licenses" }),
    activations: model.hasMany(() => Activation, { mappedBy: "license" }),
  })
  .cascades({ delete: ["activations"] })
  .indexes([
    { name: "IDX_digital_license_hash", on: ["key_hash"], unique: true, where: "deleted_at IS NULL" },
    { name: "IDX_digital_license_entitlement", on: ["entitlement_id"], unique: false, where: "deleted_at IS NULL" },
  ])

export default License
