import {
  type ChartTheme,
  type FdiTooth,
  isFdiTooth,
  isPrimaryTooth,
  type ToothStatusMap,
} from "@blueheartsworkshop/teeth-graph";
import { TeethGraph } from "@blueheartsworkshop/teeth-graph-react";
import { type CSSProperties, useId } from "react";

export function GridChart({
  selected,
  statuses,
  primary = false,
  theme,
  className,
  style,
  label,
  onToothClick,
}: {
  selected: readonly FdiTooth[];
  statuses: ToothStatusMap;
  primary?: boolean;
  theme?: ChartTheme;
  className?: string;
  style?: CSSProperties | undefined;
  label: string;
  onToothClick: (tooth: FdiTooth) => void;
}) {
  const id = useId();
  const prefix = `[id="${id}"]`;
  const selection = selected.filter((tooth) => isPrimaryTooth(tooth) === primary);
  const missing: FdiTooth[] = [];
  const statusRules: string[] = [];
  for (const key of Object.keys(statuses)) {
    const tooth = Number(key);
    if (!isFdiTooth(tooth) || isPrimaryTooth(tooth) !== primary) continue;
    const status = statuses[tooth];
    if (status === "missing") missing.push(tooth);
    else if (status && status !== "healthy") {
      const fallback = primary ? `, ${prefix} .tg__target[data-tooth="${tooth - 40}"]` : "";
      statusRules.push(
        `${prefix} .tg__target[data-tooth="${tooth}"]${fallback} { fill: var(--tg-status-${status}); fill-opacity: 0.42; }`,
      );
    }
  }

  function activate(tooth: FdiTooth) {
    const mapped = primary && !isPrimaryTooth(tooth) ? tooth + 40 : tooth;
    if (isFdiTooth(mapped)) onToothClick(mapped);
  }

  return (
    <div id={id} className={primary ? "grid-chart primary-grid" : "grid-chart"}>
      {statusRules.length > 0 && <style>{statusRules.join("\n")}</style>}
      <TeethGraph
        selected={selection}
        missing={missing}
        theme={theme}
        className={className}
        style={style}
        width={480}
        height={120}
        ariaLabel={label}
        onToothClick={activate}
      />
    </div>
  );
}
