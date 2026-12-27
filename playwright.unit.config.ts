import { defineConfig } from "@playwright/test";

// Domain and adapter tests: plain Node, no browser and no server.
export default defineConfig({
  testDir: "./tests/unit",
  outputDir: "test-results/unit",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
});
