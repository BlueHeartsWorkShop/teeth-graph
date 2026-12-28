import { defaultClientConditions, defineConfig } from "vite";

export default defineConfig({
  // Relative asset URLs, so the build also works under a GitHub Pages subpath.
  base: "./",
  resolve: {
    // Use the workspace packages' TypeScript sources, so the demo never needs a package build first.
    conditions: ["teeth-graph-source", ...defaultClientConditions],
  },
});
