// Imports the built packages in plain Node, without any source condition or bundler. Run `pnpm build` first.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { compile } from "svelte/compiler";
import { render } from "svelte/server";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

const load = (path) => import(new URL(`../packages/${path}`, import.meta.url));

const core = await load("core/dist/index.js");
assert.equal(core.formatToothRange([11, 12, 13, 21]), "#11-13,21");

const react = await load("react/dist/index.js");
assert.match(renderToStaticMarkup(createElement(react.TeethGraph, { selected: [11] })), /<svg/);

const vue = await load("vue/dist/index.js");
assert.match(await renderToString(createSSRApp({ render: () => h(vue.TeethGraph, { selected: [11] }) })), /<svg/);

const svelte = await load("svelte/dist/index.server.js");
assert.match(render(svelte.TeethGraph, { props: { selected: [11] } }).body, /<svg/);

// Consumers with their own Svelte compiler receive the .svelte source, which has to compile cleanly.
const source = readFileSync(new URL("../packages/svelte/dist/TeethGraph.svelte", import.meta.url), "utf8");
for (const generate of ["client", "server"]) {
  assert.deepEqual(compile(source, { filename: "TeethGraph.svelte", generate }).warnings, []);
}

const wc = await load("wc/dist/index.js");
assert.equal(typeof wc.defineTeethGraph, "function");

const threeD = await load("3d/dist/index.js");
assert.equal(typeof threeD.createTeethGraph3D, "function");
assert.equal(typeof threeD.getDefaultDentalArchModelUrl, "function");

const threeDReact = await load("3d/dist/react.js");
assert.equal(typeof threeDReact.TeethGraph3D, "function");

console.log("Built packages load in Node.");
