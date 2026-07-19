import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"
import DigitalProductsModule from "../modules/digital-products"

export default defineLink(
  DigitalProductsModule.linkable.digitalProduct,
  ProductModule.linkable.productVariant
)
