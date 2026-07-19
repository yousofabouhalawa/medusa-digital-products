const test = require("node:test")
const assert = require("node:assert/strict")

const {
  DigitalFulfillmentService,
} = require("../.medusa/server/src/providers/digital-fulfillment/service.js")

test("digital fulfillment provider exposes a fixed digital-delivery option", async () => {
  const provider = new DigitalFulfillmentService()
  assert.equal(DigitalFulfillmentService.identifier, "digital-products")
  assert.deepEqual(await provider.getFulfillmentOptions(), [
    { id: "digital-delivery", name: "Digital delivery" },
  ])
  assert.equal(await provider.canCalculate(), false)
})

test("digital fulfillment creates no physical labels", async () => {
  const provider = new DigitalFulfillmentService()
  assert.deepEqual(await provider.createFulfillment(), {
    data: { delivery_type: "digital" },
    labels: [],
  })
  assert.deepEqual(await provider.cancelFulfillment(), {})
})
