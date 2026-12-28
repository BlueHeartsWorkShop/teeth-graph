import { useEffect, useState } from "react";
import type { Copy } from "../i18n.js";

export function CopyButton({ value, t, label = t.copy }: { value: string; t: Copy; label?: string }) {
  const [result, setResult] = useState<"copied" | "failed">();

  useEffect(() => {
    if (!result) return;
    const timeout = window.setTimeout(() => setResult(undefined), 2500);
    return () => window.clearTimeout(timeout);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  return (
    <span className="copy-control">
      <button type="button" className="button small" onClick={copy}>
        {result === "copied" ? t.copied : label}
      </button>
      <span role="status" className={result === "failed" ? "copy-error" : "sr-only"}>
        {result === "failed" ? t.copyFailed : result === "copied" ? t.copied : ""}
      </span>
    </span>
  );
}
