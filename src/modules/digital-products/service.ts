import { MedusaService } from "@medusajs/framework/utils"
import Activation from "./models/activation"
import AuditEvent from "./models/audit-event"
import DigitalAsset from "./models/digital-asset"
import DigitalProduct from "./models/digital-product"
import DownloadGrant from "./models/download-grant"
import Entitlement from "./models/entitlement"
import License from "./models/license"
import LicensePolicy from "./models/license-policy"

class DigitalProductsModuleService extends MedusaService({
  LicensePolicy,
  DigitalProduct,
  DigitalAsset,
  Entitlement,
  License,
  Activation,
  DownloadGrant,
  AuditEvent,
}) {}

export default DigitalProductsModuleService
