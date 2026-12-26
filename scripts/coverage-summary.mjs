// Prints the coverage totals as Markdown, for the GitHub step summary.
import { readFileSync } from "node:fs";

const { total } = JSON.parse(readFileSync(new URL("../coverage/coverage-summary.json", import.meta.url), "utf8"));

const rows = ["statements", "branches", "functions", "lines"].map((metric) => {
  const { pct, covered, total: count } = total[metric];
  return `| ${metric} | ${pct}% | ${covered}/${count} |`;
});

console.log(["## Coverage", "", "| Metric | Coverage | Covered |", "| --- | ---: | ---: |", ...rows].join("\n"));
