import dentalArchUrl from "@blueheartsworkshop/teeth-graph-3d/dental-arch.glb?url";
import { TeethGraph3D, type TeethGraph3DProps } from "@blueheartsworkshop/teeth-graph-3d/react";
import { Component, type ReactNode, useState } from "react";

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function Chart3D({ fallback, ...props }: TeethGraph3DProps & { fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  return (
    <SceneBoundary fallback={fallback}>
      <TeethGraph3D {...props} modelUrl={dentalArchUrl} onError={() => setFailed(true)} />
    </SceneBoundary>
  );
}
