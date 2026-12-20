import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";
import { WxtVitest } from "wxt/testing/vitest-plugin";

export default defineConfig({
  test: {
    dir: "./src",
    chaiConfig: {
      truncateThreshold: 100, // テスト名などを省略する閾値
    },
    projects: [
      {
        plugins: [WxtVitest()],
        test: {
          name: "node",
          include: ["**/*.test.{ts,tsx}"],
          exclude: ["**/*.browser.test.{ts,tsx}"],
          setupFiles: "./src/utils/vitest.setup.ts",
        },
      },
      {
        test: {
          name: "browser",
          include: ["**/*.browser.test.{ts,tsx}"],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright(),
            instances: [{ browser: "firefox" }],
          },
        },
      },
    ],
  },
});
