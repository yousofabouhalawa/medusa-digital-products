import { model } from "@medusajs/framework/utils"
import DigitalProduct from "./digital-product"
import DownloadGrant from "./download-grant"
import License from "./license"

const Entitlement = model
  .define("digital_entitlement", {
    id: model.id({ prefix: "dent" }).primaryKey(),
    customer_id: model.text().nullable(),
    email: model.text(),
    order_id: model.text().nullable(),
    order_line_item_id: model.text().nullable(),
    status: model.enum(["active", "suspended", "revoked", "expired"]).default("active"),
    quantity: model.number().default(1),
    starts_at: model.dateTime(),
    expires_at: model.dateTime().nullable(),
    revoked_at: model.dateTime().nullable(),
    revocation_reason: model.text().nullable(),
    policy_snapshot: model.json(),
    metadata: model.json().nullable(),
    digital_product: model.belongsTo(() => DigitalProduct, { mappedBy: "entitlements" }),
    licenses: model.hasMany(() => License, { mappedBy: "entitlement" }),
    download_grants: model.hasMany(() => DownloadGrant, { mappedBy: "entitlement" }),
  })
  .cascades({ delete: ["licenses", "download_grants"] })
  .indexes([
    { name: "IDX_digital_entitlement_customer", on: ["customer_id"], unique: false, where: "deleted_at IS NULL" },
    { name: "IDX_digital_entitlement_order", on: ["order_id"], unique: false, where: "deleted_at IS NULL" },
    { name: "IDX_digital_entitlement_source", on: ["digital_product_id", "order_line_item_id"], unique: true, where: "deleted_at IS NULL AND order_line_item_id IS NOT NULL" },
    { name: "IDX_digital_entitlement_status_expiry", on: ["status", "expires_at"], unique: false, where: "deleted_at IS NULL" },
  ])

export default Entitlement
