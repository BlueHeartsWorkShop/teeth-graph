// All packages release together: one version, noted in both changelogs.
import { readFileSync } from "node:fs";

const PACKAGES = ["core", "react", "vue", "svelte", "wc", "3d"];
const CHANGELOGS = ["CHANGELOG.md", "CHANGELOG.ko.md"];

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const versions = PACKAGES.map((name) => [name, JSON.parse(read(`packages/${name}/package.json`)).version]);
const [[, version]] = versions;
const failures = [];

if (versions.some(([, other]) => other !== version)) {
  failures.push(`package versions differ: ${versions.map(([name, other]) => `${name}@${other}`).join(", ")}`);
}

const escaped = version.replace(/[.+]/g, "\\$&");
const heading = new RegExp(`^##\\s+\\[?v?${escaped}\\]?(?![\\w.+-])`, "m");
for (const file of CHANGELOGS) {
  if (!heading.test(read(file))) failures.push(`${file} has no "## ${version}" heading`);
}

// On a tag build, the tag has to name the version being published.
const { GITHUB_REF_TYPE, GITHUB_REF_NAME } = process.env;
if (GITHUB_REF_TYPE === "tag" && GITHUB_REF_NAME !== `v${version}`) {
  failures.push(`tag ${GITHUB_REF_NAME} does not match version ${version}`);
}

if (failures.length) {
  console.error(`Release check failed:\n${failures.map((failure) => `- ${failure}`).join("\n")}`);
  process.exit(1);
}
console.log(`Release check passed for ${version}.`);
