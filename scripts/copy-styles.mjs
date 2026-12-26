import { copyFileSync } from "node:fs";

copyFileSync(new URL("../packages/core/src/styles.css", import.meta.url), "dist/styles.css");
