import type { StorybookConfig } from "@storybook/react-vite";
import { defaultClientConditions, mergeConfig } from "vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs"],
  framework: { name: "@storybook/react-vite", options: {} },
  // TypeScript 7 has no JavaScript compiler API, so both docgen paths stay off and stories declare argTypes.
  typescript: { reactDocgen: false },
  features: { docgenServer: false },
  core: { disableTelemetry: true },
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      resolve: { conditions: ["teeth-graph-source", ...defaultClientConditions] },
    }),
};

export default config;
