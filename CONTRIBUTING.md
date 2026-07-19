# Contributing

1. Create a focused branch and keep changes compatible with the supported Medusa range.
2. Follow the Module → Workflow → API route architecture for mutations.
3. Add migrations for data-model changes and compensation logic for workflow steps.
4. Run `npm run release:check`, `npm run test:integration:modules` for data changes, and `npm pack --dry-run` before submitting a change. Run `npm run test:acceptance` for fulfillment, checkout, delivery-email, or download changes.
5. Never add fixtures containing real customer data or credentials.

Bug reports should include Medusa, Node.js, PostgreSQL, and plugin versions plus a minimal reproduction.
