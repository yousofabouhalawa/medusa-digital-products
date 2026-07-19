import { defineMiddlewares, validateAndTransformBody, validateAndTransformQuery } from "@medusajs/framework/http"
import {
  ActivateLicenseSchema,
  AddDigitalAssetSchema,
  CreateDigitalProductSchema,
  CreateDownloadGrantSchema,
  CreateLicensePolicySchema,
  DeactivateLicenseSchema,
  GrantEntitlementSchema,
  IssueLicenseSchema,
  ListDigitalResourcesSchema,
  RedeemDownloadSchema,
  RevokeEntitlementSchema,
  UpdateDigitalProductSchema,
  ValidateLicenseSchema,
} from "./validators"

export default defineMiddlewares({
  routes: [
    { matcher: "/admin/digital-products", method: "GET", middlewares: [validateAndTransformQuery(ListDigitalResourcesSchema, {})] },
    { matcher: "/admin/digital-products", method: "POST", middlewares: [validateAndTransformBody(CreateDigitalProductSchema)] },
    { matcher: "/admin/digital-products/:id", method: "POST", middlewares: [validateAndTransformBody(UpdateDigitalProductSchema)] },
    { matcher: "/admin/digital-products/:id/assets", method: "POST", middlewares: [validateAndTransformBody(AddDigitalAssetSchema)] },
    { matcher: "/admin/digital-products/license-policies", method: "GET", middlewares: [validateAndTransformQuery(ListDigitalResourcesSchema, {})] },
    { matcher: "/admin/digital-products/license-policies", method: "POST", middlewares: [validateAndTransformBody(CreateLicensePolicySchema)] },
    { matcher: "/admin/digital-products/entitlements", method: "GET", middlewares: [validateAndTransformQuery(ListDigitalResourcesSchema, {})] },
    { matcher: "/admin/digital-products/entitlements", method: "POST", middlewares: [validateAndTransformBody(GrantEntitlementSchema)] },
    { matcher: "/admin/digital-products/entitlements/:id/revoke", method: "POST", middlewares: [validateAndTransformBody(RevokeEntitlementSchema)] },
    { matcher: "/admin/digital-products/entitlements/:id/licenses", method: "POST", middlewares: [validateAndTransformBody(IssueLicenseSchema)] },
    { matcher: "/store/customers/me/digital-products/:id/licenses", method: "POST", middlewares: [validateAndTransformBody(IssueLicenseSchema)] },
    { matcher: "/store/customers/me/digital-products/:id/downloads", method: "POST", middlewares: [validateAndTransformBody(CreateDownloadGrantSchema)] },
    { matcher: "/digital-products/downloads/redeem", method: "GET", middlewares: [validateAndTransformQuery(RedeemDownloadSchema, {})] },
    { matcher: "/store/digital-products/downloads/redeem", method: "POST", middlewares: [validateAndTransformBody(RedeemDownloadSchema)] },
    { matcher: "/store/digital-products/downloads/redeem", method: "GET", middlewares: [validateAndTransformQuery(RedeemDownloadSchema, {})] },
    { matcher: "/store/digital-products/licenses/activate", method: "POST", middlewares: [validateAndTransformBody(ActivateLicenseSchema)] },
    { matcher: "/store/digital-products/licenses/validate", method: "POST", middlewares: [validateAndTransformBody(ValidateLicenseSchema)] },
    { matcher: "/store/digital-products/licenses/deactivate", method: "POST", middlewares: [validateAndTransformBody(DeactivateLicenseSchema)] },
  ],
})
