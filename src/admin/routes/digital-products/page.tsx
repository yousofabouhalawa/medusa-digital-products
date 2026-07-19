import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Key } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Skeleton, Table, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { sdk } from "../../lib/client"

type LicensePolicy = {
  id: string
  name: string
  license_type: string
}

type DigitalProduct = {
  id: string
  title: string
  handle: string
  status: "draft" | "active" | "archived"
  product_variant_id: string
  auto_grant: boolean
  license_policy: LicensePolicy
  assets: Array<{ id: string }>
}

type ProductsResponse = {
  digital_products: DigitalProduct[]
  count: number
  limit: number
  offset: number
}

type CountResponse = { count: number }

const PAGE_SIZE = 20

const DigitalProductsPage = () => {
  const [page, setPage] = useState(0)
  const offset = page * PAGE_SIZE

  const productsQuery = useQuery({
    queryKey: ["digital-products", PAGE_SIZE, offset],
    queryFn: () => sdk.client.fetch<ProductsResponse>(
      `/admin/digital-products?limit=${PAGE_SIZE}&offset=${offset}`
    ),
  })
  const entitlementCountQuery = useQuery({
    queryKey: ["digital-entitlements-count"],
    queryFn: () => sdk.client.fetch<CountResponse>("/admin/digital-products/entitlements?limit=1&offset=0"),
  })
  const policyCountQuery = useQuery({
    queryKey: ["digital-license-policies-count"],
    queryFn: () => sdk.client.fetch<CountResponse>("/admin/digital-products/license-policies?limit=1&offset=0"),
  })

  const isLoading = productsQuery.isLoading || entitlementCountQuery.isLoading || policyCountQuery.isLoading
  const products = productsQuery.data?.digital_products ?? []
  const count = productsQuery.data?.count ?? 0
  const pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE))

  return (
    <div className="flex flex-col gap-3">
      <Container className="divide-y p-0">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex flex-col gap-1">
            <Heading level="h1">Digital products</Heading>
            <Text size="small" leading="compact" className="text-ui-fg-subtle">
              Licensing, entitlements, device activations, and protected downloads.
            </Text>
          </div>
          <Button size="small" variant="secondary" onClick={() => productsQuery.refetch()} isLoading={productsQuery.isFetching}>
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-8"><Skeleton className="h-8 w-32" /></div>
        ) : (
          <div className="grid grid-cols-3 gap-3 px-6 py-4">
            <div className="bg-ui-bg-component shadow-elevation-card-rest rounded-md p-4">
              <Text size="small" leading="compact" className="text-ui-fg-subtle">Digital products</Text>
              <Heading level="h2">{count}</Heading>
            </div>
            <div className="bg-ui-bg-component shadow-elevation-card-rest rounded-md p-4">
              <Text size="small" leading="compact" className="text-ui-fg-subtle">Entitlements</Text>
              <Heading level="h2">{entitlementCountQuery.data?.count ?? 0}</Heading>
            </div>
            <div className="bg-ui-bg-component shadow-elevation-card-rest rounded-md p-4">
              <Text size="small" leading="compact" className="text-ui-fg-subtle">License policies</Text>
              <Heading level="h2">{policyCountQuery.data?.count ?? 0}</Heading>
            </div>
          </div>
        )}
      </Container>

      <Container className="p-0">
        {productsQuery.isLoading ? (
          <div className="flex items-center justify-center p-8"><Skeleton className="h-8 w-32" /></div>
        ) : products.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <Text size="small" leading="compact" className="text-ui-fg-subtle">
              No digital products yet. Create a license policy, then attach a digital product to a product variant through the Admin API.
            </Text>
          </div>
        ) : (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Product</Table.HeaderCell>
                <Table.HeaderCell>Status</Table.HeaderCell>
                <Table.HeaderCell>Policy</Table.HeaderCell>
                <Table.HeaderCell>Assets</Table.HeaderCell>
                <Table.HeaderCell>Automatic grants</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {products.map((product) => (
                <Table.Row key={product.id}>
                  <Table.Cell>
                    <div className="flex flex-col">
                      <Text size="small" leading="compact" weight="plus">{product.title}</Text>
                      <Text size="small" leading="compact" className="text-ui-fg-subtle">{product.handle}</Text>
                    </div>
                  </Table.Cell>
                  <Table.Cell><Badge color={product.status === "active" ? "green" : product.status === "archived" ? "grey" : "orange"}>{product.status}</Badge></Table.Cell>
                  <Table.Cell><Text size="small" leading="compact">{product.license_policy?.name ?? "—"}</Text></Table.Cell>
                  <Table.Cell><Text size="small" leading="compact">{product.assets?.length ?? 0}</Text></Table.Cell>
                  <Table.Cell><Badge color={product.auto_grant ? "green" : "grey"}>{product.auto_grant ? "Enabled" : "Disabled"}</Badge></Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        )}
        <div className="flex items-center justify-between border-t border-ui-border-base px-6 py-4">
          <Text size="small" leading="compact" className="text-ui-fg-subtle">Page {page + 1} of {pageCount}</Text>
          <div className="flex gap-2">
            <Button size="small" variant="secondary" disabled={page === 0} onClick={() => setPage((value) => value - 1)}>Previous</Button>
            <Button size="small" variant="secondary" disabled={page + 1 >= pageCount} onClick={() => setPage((value) => value + 1)}>Next</Button>
          </div>
        </div>
      </Container>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Digital Products",
  icon: Key,
})

export default DigitalProductsPage
