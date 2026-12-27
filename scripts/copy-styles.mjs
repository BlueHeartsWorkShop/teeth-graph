import { copyFileSync, readFileSync, writeFileSync } from "node:fs";

const coreStyles = new URL("../packages/core/src/styles.css", import.meta.url);
const packageStyles = process.argv[2];

if (packageStyles) {
  const styles = readFileSync(packageStyles, "utf8").replace(
    '@import "@blueheartsworkshop/teeth-graph/styles.css";',
    () => readFileSync(coreStyles, "utf8"),
  );
  writeFileSync("dist/styles.css", styles);
} else {
  copyFileSync(coreStyles, "dist/styles.css");
}
