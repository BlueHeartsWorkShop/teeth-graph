// Packs every published package and checks the tarball the way a consumer would receive it.
// Run `pnpm build` first.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const PACKAGES = ["core", "react", "vue", "svelte", "wc", "3d"];
const REQUIRED_FILES = ["README.md", "README.ko.md", "LICENSE"];

const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, stdio: "inherit" });

function checkContents(packageDir) {
  const problems = [];

  if (readFileSync(join(packageDir, "package.json"), "utf8").includes('"workspace:')) {
    problems.push('package.json still contains a "workspace:" range');
  }

  for (const name of REQUIRED_FILES) {
    if (!existsSync(join(packageDir, name))) problems.push(`${name} is missing`);
  }

  const maps = readdirSync(packageDir, { recursive: true }).filter((path) => path.endsWith(".map"));
  for (const map of maps) {
    const { sources = [], sourceRoot = "" } = JSON.parse(readFileSync(join(packageDir, map), "utf8"));
    for (const source of sources) {
      const target = resolve(packageDir, dirname(map), sourceRoot, source);
      if (relative(packageDir, target).startsWith("..") || !existsSync(target)) {
        problems.push(`${map}: source "${source}" is not in the tarball`);
      }
    }
  }

  return problems;
}

const temporary = mkdtempSync(join(tmpdir(), "teeth-graph-pack-"));
const failures = [];

try {
  for (const name of PACKAGES) {
    console.log(`\n=== packages/${name}`);
    const destination = join(temporary, name);
    const extracted = join(destination, "extracted");
    mkdirSync(extracted, { recursive: true });

    try {
      run("pnpm", ["pack", "--pack-destination", destination], join(root, "packages", name));
      const archive = readdirSync(destination).find((file) => file.endsWith(".tgz"));
      if (!archive) throw new Error("pnpm pack produced no tarball");
      const tarball = join(destination, archive);

      run("pnpm", ["exec", "publint", "run", tarball, "--strict"]);
      run("pnpm", [
        "exec",
        "attw",
        tarball,
        "--profile",
        "esm-only",
        "--exclude-entrypoints",
        "styles.css",
        "dental-arch.glb",
      ]);

      run("tar", ["-xzf", tarball, "-C", extracted]);
      for (const problem of checkContents(join(extracted, "package"))) failures.push(`${name}: ${problem}`);
    } catch (error) {
      failures.push(`${name}: ${error.message}`);
    }
  }
} finally {
  rmSync(temporary, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`\nPackage check failed:\n${failures.map((failure) => `- ${failure}`).join("\n")}`);
  process.exit(1);
}
console.log("\nAll packages passed.");
