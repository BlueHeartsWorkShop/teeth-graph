import type { ReactElement } from "react";
import { TeethGraph, type TeethGraphProps } from "./TeethGraph.js";

export type FdiTeethGraphProps = Omit<TeethGraphProps, "notation">;

export function FdiTeethGraph(props: FdiTeethGraphProps): ReactElement {
  return <TeethGraph {...props} notation="FDI" />;
}
