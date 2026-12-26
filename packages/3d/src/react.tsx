import type { FdiTooth } from "@blueheartsworkshop/teeth-graph";
import { type CSSProperties, type ReactElement, useEffect, useRef } from "react";
import { createTeethGraph3D, type TeethGraph3DController, type TeethGraph3DOptions } from "./index.js";

export interface TeethGraph3DProps extends TeethGraph3DOptions {
  width?: number | string | undefined;
  height?: number | string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  ariaLabel?: string | undefined;
}

export function TeethGraph3D(props: TeethGraph3DProps): ReactElement {
  const {
    width = "100%",
    height = 360,
    className,
    style,
    ariaLabel = "Interactive 3D dental arch",
    selected,
    missing,
    statuses,
    dentition,
    jawOpen,
    theme,
    background,
    modelUrl,
    onToothClick,
    onToothHover,
    onLoad,
    onError,
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<TeethGraph3DController | null>(null);
  const callbacksRef = useRef({ onToothClick, onToothHover, onLoad, onError });
  callbacksRef.current = { onToothClick, onToothHover, onLoad, onError };

  // biome-ignore lint/correctness/useExhaustiveDependencies: state updates are synced in the secondary effect without recreating WebGL context.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ctrl = createTeethGraph3D(el, {
      selected,
      missing,
      statuses,
      dentition,
      jawOpen,
      theme,
      background,
      modelUrl,
      onToothClick: (tooth: FdiTooth) => callbacksRef.current.onToothClick?.(tooth),
      onToothHover: (tooth: FdiTooth | null) => callbacksRef.current.onToothHover?.(tooth),
      onLoad: () => callbacksRef.current.onLoad?.(),
      onError: (err: unknown) => callbacksRef.current.onError?.(err),
    });
    controllerRef.current = ctrl;
    return () => {
      ctrl.dispose();
      controllerRef.current = null;
    };
  }, [modelUrl]);

  useEffect(() => {
    controllerRef.current?.setState({
      selected,
      missing,
      statuses,
      dentition,
      jawOpen,
      theme,
      background,
    });
  }, [selected, missing, statuses, dentition, jawOpen, theme, background]);

  return (
    <div
      ref={containerRef}
      className={className ? `tg-3d ${className}` : "tg-3d"}
      style={{ width, height, position: "relative", overflow: "hidden", borderRadius: 10, ...style }}
      role="img"
      aria-label={ariaLabel}
    />
  );
}
