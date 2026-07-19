import { Module } from "@medusajs/framework/utils"
import DigitalProductsModuleService from "./service"

export const DIGITAL_PRODUCTS_MODULE = "digitalProducts"

export default Module(DIGITAL_PRODUCTS_MODULE, {
  service: DigitalProductsModuleService,
})
