# Releasing

## One-time setup

1. Publish this repository publicly at `YousofAbouhalawa/medusa-digital-products` so it matches `package.json` exactly.
2. Enable the `npm` GitHub environment and require reviewer approval if desired.
3. For the first npm publication, add a short-lived granular token as the `NPM_TOKEN` repository secret. The release workflow uses it only as a fallback while bootstrapping the package.
4. After the package exists, configure npm Trusted Publishing for this public repository and `.github/workflows/release.yml`, then remove the token. The workflow has the `id-token: write` permission required for OIDC and provenance.

## Release checklist

1. Update `CHANGELOG.md` and the version in `package.json` and `package-lock.json`.
2. Run `npm ci`, `npm run release:check`, `npm run test:integration:modules`, and `npm pack --dry-run`.
3. Merge through a green `main` branch.
4. Create a GitHub release tagged exactly `v<package-version>`.
5. The release workflow repeats verification and publishes the package with npm provenance.
6. Install the published version into a clean Medusa application, run migrations, and execute the checkout-to-download acceptance flow.

Never reuse a published npm version. Failed releases must be corrected with a new patch version.
