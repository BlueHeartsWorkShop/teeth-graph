import { TOOTH_STATUS_COLORS, type ToothStatus } from "@blueheartsworkshop/teeth-graph";
import { CLINICAL_PALETTE } from "./clinical-samples.js";
import { getTranslator } from "./i18n.js";
import "./clinical-stories.css";

export function ClinicalStatusLegend({
  locale,
  statuses,
  withToothCodes = false,
}: {
  locale: unknown;
  statuses?: readonly ToothStatus[];
  withToothCodes?: boolean;
}) {
  const t = getTranslator(locale);
  return (
    <ul className="clinical-story__legend" aria-label={t("Status legend", "상태 범례")}>
      {CLINICAL_PALETTE.filter(({ status }) => !statuses || statuses.includes(status)).map(
        ({ status, tooth, en, ko }) => (
          <li key={status}>
            <span
              className="clinical-story__swatch"
              aria-hidden="true"
              data-status={status}
              style={{ color: TOOTH_STATUS_COLORS[status] }}
            >
              {status === "missing" ? "×" : ""}
            </span>
            {t(en, ko)}
            {withToothCodes && <code>#{tooth}</code>}
          </li>
        ),
      )}
    </ul>
  );
}
