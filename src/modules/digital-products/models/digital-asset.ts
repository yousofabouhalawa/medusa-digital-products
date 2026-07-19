import { model } from "@medusajs/framework/utils"
import DigitalProduct from "./digital-product"
import DownloadGrant from "./download-grant"

const DigitalAsset = model
  .define("digital_asset", {
    id: model.id({ prefix: "dasset" }).primaryKey(),
    file_id: model.text(),
    file_name: model.text(),
    mime_type: model.text().nullable(),
    byte_size: model.number().nullable(),
    version: model.text().default("1.0.0"),
    checksum: model.text().nullable(),
    status: model.enum(["active", "archived"]).default("active"),
    sort_order: model.number().default(0),
    metadata: model.json().nullable(),
    digital_product: model.belongsTo(() => DigitalProduct, { mappedBy: "assets" }),
    download_grants: model.hasMany(() => DownloadGrant, { mappedBy: "asset" }),
  })
  .indexes([
    { name: "IDX_digital_asset_product", on: ["digital_product_id"], unique: false, where: "deleted_at IS NULL" },
    { name: "IDX_digital_asset_file_version", on: ["digital_product_id", "file_id", "version"], unique: true, where: "deleted_at IS NULL" },
  ])

export default DigitalAsset
