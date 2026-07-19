# Changelog

## Unreleased

- Add npm and Medusa Integrations Directory discovery metadata for the Other category.
- Add Node 20/22/24 CI, PostgreSQL module integration tests, a packaged checkout-to-download acceptance host, package verification, Dependabot, and provenance-based npm release automation.
- Add release, support, contribution, issue, and directory-listing documentation.

## 0.2.2

- Add a browser-facing download redemption endpoint outside Medusa's publishable-key-protected Store namespace.
- Generate email download links that can be opened directly without SDK-only request headers.

## 0.2.1

- Read order quantities from Medusa's line-item detail graph before granting entitlements.
- Reject invalid quantities instead of attempting to persist an invalid entitlement.
- Include structured error details when automatic digital fulfillment fails.

## 0.2.0

- Add a native Medusa Fulfillment Module provider for digital delivery.
- Automatically grant entitlements, issue licenses and download grants, fulfill, deliver, and notify on `order.placed`.
- Add idempotent manual order-fulfillment recovery and one-click protected download redirects.

## 0.1.0 - 2026-07-17

- Initial Medusa v2 plugin package.
- Added digital products, policies, assets, entitlements, licenses, activations, downloads, and audit data models.
- Added Admin and Store APIs, order lifecycle subscribers, expiry job, Admin overview, migration, tests, and publishing documentation.
