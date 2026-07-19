import { z } from "@medusajs/framework/zod"

const metadata = z.record(z.string(), z.unknown()).nullable().optional()

export const ListDigitalResourcesSchema = z.object({
  limit: z.preprocess((value) => value ? Number(value) : 20, z.number().int().min(1).max(100)).optional(),
  offset: z.preprocess((value) => value ? Number(value) : 0, z.number().int().min(0)).optional(),
  status: z.enum(["draft", "active", "archived", "suspended", "revoked", "expired"]).optional(),
  order_id: z.string().optional(),
  customer_id: z.string().optional(),
})

export const CreateLicensePolicySchema = z.object({
  name: z.string().trim().min(2).max(120),
  license_type: z.enum(["perpetual", "time_limited", "subscription", "trial"]),
  validity_days: z.number().int().positive().nullable().optional(),
  max_activations: z.number().int().positive().max(1000).optional(),
  max_downloads: z.number().int().positive().max(100000).nullable().optional(),
  allow_offline: z.boolean().optional(),
  offline_grace_hours: z.number().int().min(0).max(8760).optional(),
  transferable: z.boolean().optional(),
  metadata,
})
export type CreateLicensePolicySchema = z.infer<typeof CreateLicensePolicySchema>

export const CreateDigitalProductSchema = z.object({
  title: z.string().trim().min(1).max(255),
  handle: z.string().trim().min(1).max(255).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  product_variant_id: z.string().min(1),
  license_policy_id: z.string().min(1),
  status: z.enum(["draft", "active", "archived"]).optional(),
  auto_grant: z.boolean().optional(),
  metadata,
})
export type CreateDigitalProductSchema = z.infer<typeof CreateDigitalProductSchema>

export const UpdateDigitalProductSchema = CreateDigitalProductSchema.omit({ product_variant_id: true }).partial()
export type UpdateDigitalProductSchema = z.infer<typeof UpdateDigitalProductSchema>

export const AddDigitalAssetSchema = z.object({
  file_id: z.string().min(1),
  file_name: z.string().trim().min(1).max(255),
  mime_type: z.string().max(255).nullable().optional(),
  byte_size: z.number().int().nonnegative().nullable().optional(),
  version: z.string().trim().min(1).max(64).optional(),
  checksum: z.string().trim().max(255).nullable().optional(),
  sort_order: z.number().int().min(0).optional(),
  metadata,
})
export type AddDigitalAssetSchema = z.infer<typeof AddDigitalAssetSchema>

export const GrantEntitlementSchema = z.object({
  digital_product_id: z.string().min(1),
  customer_id: z.string().nullable().optional(),
  email: z.string().email(),
  order_id: z.string().nullable().optional(),
  order_line_item_id: z.string().nullable().optional(),
  quantity: z.number().int().positive().max(1000).optional(),
  starts_at: z.string().datetime().optional(),
  expires_at: z.string().datetime().nullable().optional(),
  metadata,
})
export type GrantEntitlementSchema = z.infer<typeof GrantEntitlementSchema>

export const RevokeEntitlementSchema = z.object({ reason: z.string().trim().min(3).max(500) })
export type RevokeEntitlementSchema = z.infer<typeof RevokeEntitlementSchema>

export const IssueLicenseSchema = z.object({})
export type IssueLicenseSchema = z.infer<typeof IssueLicenseSchema>

export const CreateDownloadGrantSchema = z.object({
  asset_id: z.string().min(1),
  ttl_seconds: z.number().int().min(30).max(3600).optional(),
})
export type CreateDownloadGrantSchema = z.infer<typeof CreateDownloadGrantSchema>

export const RedeemDownloadSchema = z.object({ token: z.string().min(32).max(512) })
export type RedeemDownloadSchema = z.infer<typeof RedeemDownloadSchema>

export const ActivateLicenseSchema = z.object({
  license_key: z.string().min(20).max(128),
  device_id: z.string().min(3).max(512),
  device_label: z.string().trim().max(120).nullable().optional(),
  metadata,
})
export type ActivateLicenseSchema = z.infer<typeof ActivateLicenseSchema>

export const ValidateLicenseSchema = z.object({
  license_key: z.string().min(20).max(128),
  device_id: z.string().min(3).max(512).optional(),
})
export type ValidateLicenseSchema = z.infer<typeof ValidateLicenseSchema>

export const DeactivateLicenseSchema = z.object({
  license_key: z.string().min(20).max(128),
  device_id: z.string().min(3).max(512),
})
export type DeactivateLicenseSchema = z.infer<typeof DeactivateLicenseSchema>
