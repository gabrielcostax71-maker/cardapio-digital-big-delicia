import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL,
    locale: "pt-BR",
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
    launchOptions: {
      executablePath: existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined,
    },
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 3000 --strictPort",
    url: baseURL,
    reuseExistingServer: true,
    gracefulShutdown: { signal: "SIGINT", timeout: 5000 },
  },
});
