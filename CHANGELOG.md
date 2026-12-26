# Changelog

[한국어](./CHANGELOG.ko.md)

All six packages share one version number.

## 0.1.0

Initial release.

- `@blueheartsworkshop/teeth-graph`: ISO 3950 (FDI) and ADA Universal conversion for 32 permanent and 20 primary teeth,
  contiguous grouping, range formatting, grid layout, 2D anatomical odontogram layout (`buildAnatomicalChart` for `arch`
  and `linear`), 5 built-in theme presets (`clinical`, `radiology`, `pediatric`, `high-contrast`, `paper`), clinical
  `ToothStatus` coloring (`caries`, `filled`, `crown`, `implant`, `root-canal`, `missing`), and HiDPI Canvas rendering.
- `@blueheartsworkshop/teeth-graph-react`, `-vue`, `-svelte` and `-wc`: SVG, Canvas and Universal text charts with optional
  pointer and keyboard selection, plus `AnatomicalTeethGraph` in React.
- `@blueheartsworkshop/teeth-graph-3d`: Interactive Three.js 3D dental arch viewer (`createTeethGraph3D` and React
  `TeethGraph3D`) with a clean-room MIT procedural 52-tooth + gingiva + articulated jaw GLB (`dental-arch.glb`) synced
  with FDI selection, tooth statuses, jaw opening, and themes.
- Light, dark, and preset themes through CSS custom properties.
