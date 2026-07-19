import { existsSync, readFileSync, readdirSync } from "node:fs"
import { resolve } from "node:path"

const root = process.cwd()
const manifest = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"))

const errors = []
const requiredMetadata = ["name", "version", "description", "license", "repository", "homepage", "bugs"]
for (const field of requiredMetadata) {
  if (!manifest[field]) errors.push(`package.json is missing ${field}`)
}

for (const keyword of ["medusa-v2", "medusa-plugin", "medusa-plugin-integration", "medusa-plugin-other"]) {
  if (!manifest.keywords?.includes(keyword)) errors.push(`package.json is missing keyword ${keyword}`)
}

for (const file of ["README.md", "LICENSE", "CHANGELOG.md", "SECURITY.md"]) {
  if (!existsSync(resolve(root, file))) errors.push(`${file} is missing`)
}

const exportTargets = []
for (const value of Object.values(manifest.exports || {})) {
  if (typeof value === "string" && !value.includes("*")) exportTargets.push(value)
  if (value && typeof value === "object") {
    for (const target of Object.values(value)) {
      if (typeof target === "string" && !target.includes("*")) exportTargets.push(target)
    }
  }
}

for (const target of new Set(exportTargets)) {
  if (!existsSync(resolve(root, target))) errors.push(`export target does not exist: ${target}`)
}

if (!manifest.files?.includes(".medusa/server")) {
  errors.push("package files must include .medusa/server")
}
if (manifest.files?.some((entry) => entry === "src" || entry.startsWith("tests"))) {
  errors.push("source or test fixtures must not be included in the runtime package")
}

const compiledRoot = resolve(root, ".medusa/server")
if (existsSync(compiledRoot)) {
  const pending = [compiledRoot]
  while (pending.length) {
    const directory = pending.pop()
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name)
      if (entry.isDirectory()) pending.push(path)
      if (entry.name === "__tests__" || /\.(spec|test)\.[cm]?js$/.test(entry.name)) {
        errors.push(`compiled test artifact must not be published: ${path.slice(root.length + 1)}`)
      }
    }
  }
}

if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join("\n"))
  process.exit(1)
}

console.log(`Package verification passed for ${manifest.name}@${manifest.version}`)
