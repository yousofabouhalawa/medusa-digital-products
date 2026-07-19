const { loadEnv } = require("@medusajs/framework/utils")

loadEnv("test", process.cwd())

module.exports = {
  transform: {
    "^.+\\.[jt]s$": [
      "@swc/jest",
      {
        jsc: {
          parser: { syntax: "typescript", decorators: true },
          target: "es2021",
        },
      },
    ],
  },
  testEnvironment: "node",
  moduleFileExtensions: ["js", "json", "ts"],
  testPathIgnorePatterns: ["<rootDir>/.medusa/", "<rootDir>/node_modules/"],
  setupFiles: ["./integration-tests/setup.js"],
  testMatch:
    process.env.TEST_TYPE === "integration:modules"
      ? ["<rootDir>/src/modules/**/__tests__/**/*.spec.ts"]
      : ["<rootDir>/tests/**/*.test.cjs"],
}
