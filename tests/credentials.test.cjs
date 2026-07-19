const test = require("node:test")
const assert = require("node:assert/strict")

process.env.DIGITAL_PRODUCTS_SECRET = "test-only-secret-that-is-longer-than-thirty-two-characters"

const {
  generateDownloadToken,
  generateLicenseKey,
  hashCredential,
  normalizeLicenseKey,
  safeHashEqual,
} = require("../.medusa/server/src/utils/credentials.js")

test("license keys use an unambiguous segmented format", () => {
  const key = generateLicenseKey()
  assert.match(key, /^MDP-[A-HJ-NP-Z2-9]{5}(?:-[A-HJ-NP-Z2-9]{5}){3}$/)
})

test("license keys are normalized before lookup", () => {
  assert.equal(normalizeLicenseKey("  mdp-abcde-fghjk-mnpqr-stuvw  "), "MDP-ABCDE-FGHJK-MNPQR-STUVW")
})

test("credential hashes are deterministic and comparable without plaintext storage", () => {
  const first = hashCredential("secret-value")
  const second = hashCredential("secret-value")
  const different = hashCredential("different-value")
  assert.equal(first.length, 64)
  assert.equal(safeHashEqual(first, second), true)
  assert.equal(safeHashEqual(first, different), false)
})

test("download tokens have sufficient entropy", () => {
  const first = generateDownloadToken()
  const second = generateDownloadToken()
  assert.ok(first.length >= 43)
  assert.notEqual(first, second)
})
