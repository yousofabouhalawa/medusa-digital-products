import { model } from "@medusajs/framework/utils"
import DigitalAsset from "./digital-asset"
import Entitlement from "./entitlement"

const DownloadGrant = model
  .define("digital_download_grant", {
    id: model.id({ prefix: "ddown" }).primaryKey(),
    token_hash: model.text(),
    status: model.enum(["issued", "consumed", "revoked", "expired"]).default("issued"),
    expires_at: model.dateTime(),
    max_uses: model.number().default(1),
    use_count: model.number().default(0),
    last_used_at: model.dateTime().nullable(),
    metadata: model.json().nullable(),
    entitlement: model.belongsTo(() => Entitlement, { mappedBy: "download_grants" }),
    asset: model.belongsTo(() => DigitalAsset, { mappedBy: "download_grants" }),
  })
  .indexes([
    { name: "IDX_digital_download_token", on: ["token_hash"], unique: true, where: "deleted_at IS NULL" },
    { name: "IDX_digital_download_entitlement", on: ["entitlement_id"], unique: false, where: "deleted_at IS NULL" },
    { name: "IDX_digital_download_expiry", on: ["status", "expires_at"], unique: false, where: "deleted_at IS NULL" },
  ])

export default DownloadGrant
