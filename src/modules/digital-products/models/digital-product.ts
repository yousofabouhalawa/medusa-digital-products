import { model } from "@medusajs/framework/utils"
import DigitalAsset from "./digital-asset"
import Entitlement from "./entitlement"
import LicensePolicy from "./license-policy"

const DigitalProduct = model
  .define("digital_product", {
    id: model.id({ prefix: "dprod" }).primaryKey(),
    title: model.text().searchable(),
    handle: model.text(),
    status: model.enum(["draft", "active", "archived"]).default("draft"),
    product_variant_id: model.text(),
    auto_grant: model.boolean().default(true),
    metadata: model.json().nullable(),
    license_policy: model.belongsTo(() => LicensePolicy, { mappedBy: "digital_products" }),
    assets: model.hasMany(() => DigitalAsset, { mappedBy: "digital_product" }),
    entitlements: model.hasMany(() => Entitlement, { mappedBy: "digital_product" }),
  })
  .cascades({ delete: ["assets"] })
  .indexes([
    { name: "IDX_digital_product_handle", on: ["handle"], unique: true, where: "deleted_at IS NULL" },
    { name: "IDX_digital_product_variant", on: ["product_variant_id"], unique: true, where: "deleted_at IS NULL" },
    { name: "IDX_digital_product_status", on: ["status"], unique: false, where: "deleted_at IS NULL" },
  ])

export default DigitalProduct
