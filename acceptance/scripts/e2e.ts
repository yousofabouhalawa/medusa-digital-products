/* eslint-disable @medusajs/use-medusa-error-not-generic-error */

import { readFile } from "node:fs/promises"
import Medusa from "@medusajs/js-sdk"

const backendUrl = process.env.MEDUSA_BACKEND_URL || "http://localhost:9100"
const mailpitUrl = process.env.MAILPIT_URL || "http://localhost:8030"

async function main() {
  const publishableKey = (await readFile("publishable-key.txt", "utf8")).trim()
  const sdk = new Medusa({ baseUrl: backendUrl, publishableKey })
  const email = `acceptance-${Date.now()}@example.test`
  const { regions } = await sdk.store.region.list({ limit: 1 })
  const region = regions[0]
  if (!region) throw new Error("Acceptance region was not seeded")

  const { products } = await sdk.store.product.list({
    region_id: region.id,
    handle: "acceptance-developer-toolkit",
    fields: "+variants.calculated_price",
  })
  const variant = products[0]?.variants?.[0]
  if (!variant) throw new Error("Acceptance product variant was not seeded")

  const { cart } = await sdk.store.cart.create({
    region_id: region.id,
    email,
    shipping_address: {
      first_name: "Acceptance",
      last_name: "Buyer",
      address_1: "1 Test Street",
      city: "New York",
      postal_code: "10001",
      country_code: "us",
    },
  })
  await sdk.store.cart.createLineItem(cart.id, { variant_id: variant.id, quantity: 1 })
  const { shipping_options: options } = await sdk.store.fulfillment.listCartOptions({
    cart_id: cart.id,
  })
  const digitalOption = options.find((option) => option.name === "Digital Delivery")
  if (!digitalOption) throw new Error("Digital Delivery was not returned at checkout")
  await sdk.store.cart.addShippingMethod(cart.id, { option_id: digitalOption.id, data: {} })

  const { cart: paymentCart } = await sdk.store.cart.retrieve(cart.id, {
    fields: "*items,*shipping_methods,*payment_collection",
  })
  await sdk.store.payment.initiatePaymentSession(paymentCart, {
    provider_id: "pp_system_default",
    data: {},
  })
  const completed = await sdk.store.cart.complete(cart.id)
  if (completed.type !== "order") {
    throw new Error(completed.error?.message || "Acceptance checkout failed")
  }

  let message: { ID: string } | undefined
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const response = await fetch(`${mailpitUrl}/api/v1/messages`)
    const inbox = (await response.json()) as {
      messages: Array<{ ID: string; To: Array<{ Address: string }> }>
    }
    message = inbox.messages.find((candidate) =>
      candidate.To.some((recipient) => recipient.Address === email)
    )
    if (message) break
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  if (!message) throw new Error("Digital fulfillment email did not arrive")

  const response = await fetch(`${mailpitUrl}/api/v1/message/${message.ID}`)
  const rawMessage = JSON.stringify(await response.json())
  if (!rawMessage.includes("MDP-")) throw new Error("Email does not contain a license key")
  const downloadUrl = rawMessage.match(
    /https?:\/\/[^"\\\s<]+\/digital-products\/downloads\/redeem\?token=[^"\\\s<]+/
  )?.[0]
  if (!downloadUrl) throw new Error("Email does not contain the public browser download URL")

  const redemption = await fetch(downloadUrl, { redirect: "manual" })
  if (redemption.status !== 303 || !redemption.headers.get("location")) {
    throw new Error(`Browser redemption failed with ${redemption.status}`)
  }
  const asset = await fetch(redemption.headers.get("location")!)
  const assetBytes = await asset.arrayBuffer()
  if (!asset.ok || assetBytes.byteLength === 0) {
    throw new Error(
      `Redirected private asset failed with ${asset.status} and ${assetBytes.byteLength} bytes`
    )
  }

  console.log(`Acceptance passed: order ${completed.order.id}, email ${message.ID}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
