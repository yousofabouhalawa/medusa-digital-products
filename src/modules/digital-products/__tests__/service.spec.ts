import { moduleIntegrationTestRunner } from "@medusajs/test-utils"
import { DIGITAL_PRODUCTS_MODULE } from ".."
import DigitalProductsModuleService from "../service"
import Activation from "../models/activation"
import AuditEvent from "../models/audit-event"
import DigitalAsset from "../models/digital-asset"
import DigitalProduct from "../models/digital-product"
import DownloadGrant from "../models/download-grant"
import Entitlement from "../models/entitlement"
import License from "../models/license"
import LicensePolicy from "../models/license-policy"

moduleIntegrationTestRunner<DigitalProductsModuleService>({
  moduleName: DIGITAL_PRODUCTS_MODULE,
  moduleModels: [
    LicensePolicy,
    DigitalProduct,
    DigitalAsset,
    Entitlement,
    License,
    Activation,
    DownloadGrant,
    AuditEvent,
  ],
  resolve: "./src/modules/digital-products",
  testSuite: ({ service }) => {
    describe("Digital products module", () => {
      it("persists the policy, product, asset, entitlement, license, activation, and download graph", async () => {
        const policy = await service.createLicensePolicies({
          name: "Integration perpetual policy",
          license_type: "perpetual",
          max_activations: 2,
          max_downloads: 3,
          allow_offline: true,
          offline_grace_hours: 24,
          transferable: false,
        })
        const product = await service.createDigitalProducts({
          title: "Integration product",
          handle: "integration-product",
          product_variant_id: "variant_integration",
          license_policy_id: policy.id,
          status: "active",
          auto_grant: true,
        })
        const asset = await service.createDigitalAssets({
          digital_product_id: product.id,
          file_id: "file_integration",
          file_name: "integration.zip",
          mime_type: "application/zip",
          byte_size: 128,
          version: "1.0.0",
          status: "active",
          sort_order: 0,
        })
        const entitlement = await service.createEntitlements({
          digital_product_id: product.id,
          customer_id: "cus_integration",
          email: "buyer@example.test",
          order_id: "order_integration",
          order_line_item_id: "item_integration",
          status: "active",
          quantity: 1,
          starts_at: new Date(),
          policy_snapshot: {
            id: policy.id,
            license_type: policy.license_type,
            max_activations: policy.max_activations,
            max_downloads: policy.max_downloads,
          },
        })
        const license = await service.createLicenses({
          entitlement_id: entitlement.id,
          key_hash: "integration-license-hash",
          key_prefix: "MDP-TEST",
          status: "active",
          activation_limit: 2,
        })
        const activation = await service.createActivations({
          license_id: license.id,
          device_id_hash: "integration-device-hash",
          device_label: "CI device",
          last_seen_at: new Date(),
        })
        const grant = await service.createDownloadGrants({
          entitlement_id: entitlement.id,
          asset_id: asset.id,
          token_hash: "integration-download-hash",
          status: "issued",
          expires_at: new Date(Date.now() + 60_000),
          max_uses: 1,
          use_count: 0,
        })

        const storedProduct = await service.retrieveDigitalProduct(product.id, {
          relations: ["license_policy", "assets", "entitlements"],
        })
        const storedLicense = await service.retrieveLicense(license.id, {
          relations: ["activations"],
        })

        expect(storedProduct.license_policy.id).toBe(policy.id)
        expect(storedProduct.assets.map((item) => item.id)).toContain(asset.id)
        expect(storedProduct.entitlements.map((item) => item.id)).toContain(entitlement.id)
        expect(storedLicense.activations.map((item) => item.id)).toContain(activation.id)
        expect((await service.retrieveDownloadGrant(grant.id)).token_hash).toBe(
          "integration-download-hash"
        )
      })

      it("enforces one digital product per Medusa variant", async () => {
        const policy = await service.createLicensePolicies({
          name: "Unique variant policy",
          license_type: "perpetual",
        })
        await service.createDigitalProducts({
          title: "First product",
          handle: "first-unique-product",
          product_variant_id: "variant_unique",
          license_policy_id: policy.id,
        })

        await expect(
          service.createDigitalProducts({
            title: "Second product",
            handle: "second-unique-product",
            product_variant_id: "variant_unique",
            license_policy_id: policy.id,
          })
        ).rejects.toThrow()
      })
    })
  },
})

jest.setTimeout(120_000)
