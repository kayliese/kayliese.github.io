import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORTFOLIO_TEST_PORT ?? 4173);
const baseURL = new URL(`http://127.0.0.1:${port}`).origin;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL,
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  webServer: {
    command: `npm run preview -- --bypass-lock --strictPort --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
