declare module "medusa-plugin-digital-products/workflows" {
  import type { MedusaContainer } from "@medusajs/framework/types"

  type RunnableWorkflow<TInput, TResult> = (container: MedusaContainer) => {
    run(args: { input: TInput }): Promise<{ result: TResult }>
  }

  export const createLicensePolicyWorkflow: RunnableWorkflow<
    {
      name: string
      license_type: "perpetual" | "time_limited" | "subscription" | "trial"
      validity_days?: number | null
      max_activations?: number
      max_downloads?: number | null
      allow_offline?: boolean
      offline_grace_hours?: number
      transferable?: boolean
      metadata?: Record<string, unknown> | null
    },
    { id: string }
  >

  export const createDigitalProductWorkflow: RunnableWorkflow<
    {
      title: string
      handle: string
      product_variant_id: string
      license_policy_id: string
      status?: "draft" | "active" | "archived"
      auto_grant?: boolean
      metadata?: Record<string, unknown> | null
    },
    { id: string }
  >

  export const addDigitalAssetWorkflow: RunnableWorkflow<
    {
      digital_product_id: string
      file_id: string
      file_name: string
      mime_type?: string | null
      byte_size?: number | null
      version?: string
      checksum?: string | null
      sort_order?: number
      metadata?: Record<string, unknown> | null
    },
    { id: string }
  >
}
