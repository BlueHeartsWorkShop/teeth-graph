import type { ReactElement } from "react";
import { TeethGraph, type TeethGraphProps } from "./TeethGraph.js";

export type UniversalTeethGraphProps = Omit<TeethGraphProps, "notation">;

export function UniversalTeethGraph(props: UniversalTeethGraphProps): ReactElement {
  return <TeethGraph {...props} notation="UNIVERSAL" />;
}
