import { svelte } from "@sveltejs/vite-plugin-svelte";
import vue from "@vitejs/plugin-vue";
import { playwright } from "@vitest/browser-playwright";
import { defaultClientConditions, defaultServerConditions } from "vite";
import { defineConfig } from "vitest/config";

const SOURCE = "teeth-graph-source";
const resolve = { conditions: [SOURCE, ...defaultClientConditions] };

export default defineConfig({
  plugins: [vue(), svelte()],
  resolve,
  ssr: { resolve: { conditions: [SOURCE, ...defaultServerConditions] } },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["packages/*/src/**/*.test.{ts,tsx}"],
          exclude: ["**/*.browser.test.{ts,tsx}"],
        },
      },
      {
        extends: true,
        test: {
          name: "browser",
          include: ["packages/*/src/**/*.browser.test.{ts,tsx}"],
          setupFiles: ["./vitest.browser-setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            viewport: { width: 1280, height: 900 },
            provider: playwright(
              process.env.CHROMIUM ? { launchOptions: { executablePath: process.env.CHROMIUM } } : {},
            ),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["packages/*/src/**/*.{ts,tsx,svelte}"],
      exclude: ["**/*.test.{ts,tsx}", "**/*.d.ts", "packages/3d/src/**"],
      reporter: ["text", "json-summary", "html"],
      reportsDirectory: "coverage",
      thresholds: { statements: 95, branches: 85, functions: 95, lines: 95 },
    },
  },
});
