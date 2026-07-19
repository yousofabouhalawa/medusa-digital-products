import { createHmac, randomBytes, timingSafeEqual } from "node:crypto"
import { MedusaError } from "@medusajs/framework/utils"

const LICENSE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

const secret = () => {
  const value = process.env.DIGITAL_PRODUCTS_SECRET

  if (!value || value.length < 32) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      "DIGITAL_PRODUCTS_SECRET must be configured with at least 32 characters"
    )
  }

  return value
}

const randomSegment = (length: number) => {
  const bytes = randomBytes(length)
  let result = ""

  for (let index = 0; index < length; index += 1) {
    result += LICENSE_ALPHABET[bytes[index] % LICENSE_ALPHABET.length]
  }

  return result
}

export const generateLicenseKey = () =>
  `MDP-${randomSegment(5)}-${randomSegment(5)}-${randomSegment(5)}-${randomSegment(5)}`

export const generateDownloadToken = () => randomBytes(32).toString("base64url")

export const normalizeLicenseKey = (value: string) => value.trim().toUpperCase()

export const hashCredential = (value: string) =>
  createHmac("sha256", secret()).update(value).digest("hex")

export const hashDeviceId = (value: string) =>
  createHmac("sha256", secret()).update(`device:${value.trim()}`).digest("hex")

export const safeHashEqual = (left: string, right: string) => {
  const leftBuffer = Buffer.from(left, "hex")
  const rightBuffer = Buffer.from(right, "hex")

  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}
