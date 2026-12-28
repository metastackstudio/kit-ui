import { defineConfig } from "@playwright/test";
import net from "node:net";

// Browser tests against the built Zensical docs site (production previews
// build: client bundle + SSR bundle + Zensical + DSD injection). See
// docs/testing.md.
if (!process.env["KIT_UI_TEST_PORT"]) {
  const probe = net.createServer();
  await new Promise<void>((resolve, reject) => {
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", resolve);
  });
  const claimed = (probe.address() as net.AddressInfo).port;
  await new Promise<void>((resolve) => probe.close(() => resolve()));
  process.env["KIT_UI_TEST_PORT"] = String(claimed);
}
const port = Number(process.env["KIT_UI_TEST_PORT"]);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "tests/docs",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  retries: process.env["CI"] ? 2 : 0,
  reporter: process.env["CI"]
    ? [["list"], ["github"], ["json", { outputFile: "test-results/playwright/docs.json" }]]
    : "list",
  use: {
    baseURL,
    viewport: { width: 1280, height: 800 },
    trace: process.env["CI"] ? "retain-on-failure" : "off",
  },
  webServer: {
    command: "bun scripts/serve-docs-tests.ts",
    url: baseURL,
    reuseExistingServer: !process.env["CI"],
    timeout: 240_000,
  },
});
