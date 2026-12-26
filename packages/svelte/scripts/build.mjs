// Strips types from the component, verifies it with the Svelte compiler and emits dist/.
// `--check` only verifies.
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire, stripTypeScriptTypes } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "svelte/compiler";

const root = fileURLToPath(new URL("../", import.meta.url));
const file = (path) => join(root, path);

const source = readFileSync(file("src/TeethGraph.svelte"), "utf8");
const component = source.replace(
  /<script lang="ts">([\s\S]*?)<\/script>/,
  (_, code) => `<script>${stripTypeScriptTypes(code)}</script>`,
);
// Template expressions carry no type annotations, so the result must compile as plain JavaScript.
const compiled = Object.fromEntries(
  ["client", "server"].map((generate) => {
    const { js, warnings } = compile(component, { filename: "TeethGraph.svelte", generate, css: "external" });
    if (warnings.length) {
      throw new Error(`${generate}: ${warnings.map(({ code, message }) => `${code}: ${message}`).join("\n")}`);
    }
    return [generate, js.code];
  }),
);

if (!process.argv.includes("--check")) {
  rmSync(file("dist"), { recursive: true, force: true });
  const typescript = dirname(createRequire(import.meta.url).resolve("typescript/package.json"));
  execFileSync(process.execPath, [join(typescript, "bin/tsc"), "-p", "tsconfig.build.json"], {
    cwd: root,
    stdio: "inherit",
  });

  const index = readFileSync(file("dist/index.js"), "utf8").replace(/\n\/\/# sourceMappingURL=.*\n?$/, "\n");
  const entry = (specifier) => index.replace("./TeethGraph.svelte", specifier);
  writeFileSync(file("dist/TeethGraph.svelte"), component);
  writeFileSync(file("dist/TeethGraph.client.js"), compiled.client);
  writeFileSync(file("dist/TeethGraph.server.js"), compiled.server);
  writeFileSync(file("dist/index.svelte.js"), index);
  writeFileSync(file("dist/index.js"), entry("./TeethGraph.client.js"));
  writeFileSync(file("dist/index.server.js"), entry("./TeethGraph.server.js"));
  copyFileSync(file("src/TeethGraph.d.svelte.ts"), file("dist/TeethGraph.d.svelte.ts"));
  copyFileSync(file("../core/src/styles.css"), file("dist/styles.css"));
}
