import type { INotificationModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type { OrderDownloadDelivery } from "./create-order-download-grants"
import type { OrderLicenseDelivery } from "./issue-order-licenses"
import type { PreparedOrderDigitalDelivery } from "./prepare-order-digital-delivery"

type SendOrderDigitalDeliveryInput = {
  prepared: PreparedOrderDigitalDelivery
  license_delivery: OrderLicenseDelivery
  download_delivery: OrderDownloadDelivery
}

const escapeHtml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

export const sendOrderDigitalDeliveryStep = createStep(
  "send-order-digital-delivery",
  async (input: SendOrderDigitalDeliveryInput, { container }) => {
    const notifications: INotificationModuleService = container.resolve(Modules.NOTIFICATION)
    const { prepared, license_delivery: licenseDelivery, download_delivery: downloadDelivery } = input
    const backendUrl = (process.env.MEDUSA_BACKEND_URL ?? process.env.DIGITAL_PRODUCTS_BACKEND_URL ?? "http://localhost:9000")
      .replace(/\/$/, "")
    const accountUrl = process.env.DIGITAL_PRODUCTS_ACCOUNT_URL

    const licenseText = licenseDelivery.licenses.length
      ? licenseDelivery.licenses
          .map((license) => `${license.product_title}: ${license.license_key}`)
          .join("\n")
      : "Your existing license keys remain available in your account."
    const downloadText = downloadDelivery.downloads.length
      ? downloadDelivery.downloads
          .map(
            (download) =>
              `${download.product_title} — ${download.file_name}: ${backendUrl}/digital-products/downloads/redeem?token=${encodeURIComponent(download.token)}`
          )
          .join("\n")
      : ""

    const licenseHtml = licenseDelivery.licenses.length
      ? `<h2>License keys</h2><ul>${licenseDelivery.licenses
          .map(
            (license) =>
              `<li><strong>${escapeHtml(license.product_title)}</strong><br><code>${escapeHtml(license.license_key)}</code></li>`
          )
          .join("")}</ul>`
      : ""
    const downloadHtml = downloadDelivery.downloads.length
      ? `<h2>Downloads</h2><ul>${downloadDelivery.downloads
          .map((download) => {
            const url = `${backendUrl}/digital-products/downloads/redeem?token=${encodeURIComponent(download.token)}`
            return `<li><strong>${escapeHtml(download.product_title)}</strong> — <a href="${escapeHtml(url)}">${escapeHtml(download.file_name)}</a></li>`
          })
          .join("")}</ul><p>These protected links expire. Your customer account can issue new links while the entitlement is active.</p>`
      : ""
    const accountText = accountUrl ? `\nManage your digital purchases: ${accountUrl}` : ""
    const accountHtml = accountUrl
      ? `<p><a href="${escapeHtml(accountUrl)}">Manage your digital purchases</a></p>`
      : ""

    const notification = await notifications.createNotifications({
      to: prepared.email,
      channel: "email",
      template: null,
      content: {
        subject: `Your digital order ${prepared.order_id} is ready`,
        text: `Your digital purchase is ready.\n\n${licenseText}${downloadText ? `\n\nDownloads:\n${downloadText}` : ""}${accountText}`,
        html: `<h1>Your digital purchase is ready</h1>${licenseHtml}${downloadHtml}${accountHtml}`,
      },
      data: {
        order_id: prepared.order_id,
        product_count: prepared.products.length,
        license_count: licenseDelivery.licenses.length,
        download_count: downloadDelivery.downloads.length,
      },
      trigger_type: "digital_products.order_delivered",
      resource_id: prepared.order_id,
      resource_type: "order",
      receiver_id: prepared.customer_id,
      idempotency_key: `digital-products-delivery:${prepared.order_id}`,
    })

    return new StepResponse({ notification_id: notification.id, status: notification.status })
  }
)
