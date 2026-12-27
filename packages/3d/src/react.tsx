import { type CSSProperties, type ReactElement, useEffect, useRef } from "react";
import { createTeethGraph3D, type TeethGraph3DController, type TeethGraph3DOptions } from "./index.js";

/** 3D 장면 옵션과 React 컨테이너의 크기, 스타일 및 접근성 이름. */
export interface TeethGraph3DProps extends TeethGraph3DOptions {
  /** 컨테이너의 CSS 너비. 기본값은 "100%"입니다. */
  width?: number | string | undefined;
  /** 컨테이너의 CSS 높이. 기본값은 360px입니다. */
  height?: number | string | undefined;
  /** 컨테이너의 기본 tg-3d 클래스에 덧붙일 클래스. */
  className?: string | undefined;
  /** 컨테이너의 기본 인라인 스타일을 덮어쓸 React 스타일 객체. */
  style?: CSSProperties | undefined;
  /** 컨테이너의 접근성 이름. 기본값은 "Interactive 3D dental arch"입니다. */
  ariaLabel?: string | undefined;
}

/**
 * React 컴포넌트의 생명주기에 맞춰 WebGL 치열궁 뷰를 관리합니다.
 *
 * SSR에서는 컨테이너를 렌더링하며 장면은 브라우저에 마운트된 뒤 생성합니다.
 * 상태 변경은 기존 컨트롤러에 적용합니다. 모델 URL이 바뀌거나 컴포넌트가
 * 언마운트되면 해당 컨트롤러를 해제합니다.
 *
 * @param props - 장면 상태, 모델 URL, 콜백 및 컨테이너 표시 옵션.
 * @returns WebGL Canvas를 삽입할 접근성 이름이 있는 React div 요소.
 *
 * @example
 * ```tsx
 * <TeethGraph3D height={400} selected={[11]} jawOpen={0.5} />
 * ```
 */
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
    supernumerary,
    dentition,
    jawOpen = 0.25,
    theme,
    background,
    modelUrl,
    onToothClick,
    onToothHover,
    onSupernumeraryClick,
    onSupernumeraryHover,
    onLoad,
    onError,
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<TeethGraph3DController | null>(null);
  const callbacks = { onToothClick, onToothHover, onSupernumeraryClick, onSupernumeraryHover, onLoad, onError };
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;

  // biome-ignore lint/correctness/useExhaustiveDependencies: state updates are synced in the secondary effect without recreating WebGL context.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ctrl = createTeethGraph3D(el, {
      selected,
      missing,
      statuses,
      supernumerary,
      dentition,
      jawOpen,
      theme,
      background,
      modelUrl,
      onToothClick: (tooth) => callbacksRef.current.onToothClick?.(tooth),
      onToothHover: (tooth) => callbacksRef.current.onToothHover?.(tooth),
      onSupernumeraryClick: (tooth) => callbacksRef.current.onSupernumeraryClick?.(tooth),
      onSupernumeraryHover: (tooth) => callbacksRef.current.onSupernumeraryHover?.(tooth),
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
      supernumerary,
      dentition,
      jawOpen,
      theme,
      background,
    });
  }, [selected, missing, statuses, supernumerary, dentition, jawOpen, theme, background]);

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
