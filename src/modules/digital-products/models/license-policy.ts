import { model } from "@medusajs/framework/utils"

const LicensePolicy = model
  .define("digital_license_policy", {
    id: model.id({ prefix: "dlpol" }).primaryKey(),
    name: model.text(),
    license_type: model.enum(["perpetual", "time_limited", "subscription", "trial"]).default("perpetual"),
    validity_days: model.number().nullable(),
    max_activations: model.number().default(1),
    max_downloads: model.number().nullable(),
    allow_offline: model.boolean().default(false),
    offline_grace_hours: model.number().default(0),
    transferable: model.boolean().default(false),
    metadata: model.json().nullable(),
    digital_products: model.hasMany(() => DigitalProduct, { mappedBy: "license_policy" }),
  })
  .indexes([
    { name: "IDX_digital_license_policy_name", on: ["name"], unique: true, where: "deleted_at IS NULL" },
  ])

// Circular model references are resolved lazily by the DML.
import DigitalProduct from "./digital-product"

export default LicensePolicy
