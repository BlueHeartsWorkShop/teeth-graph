[English](./theming.md)

# 테마

![테마 토큰](./images/theming-tokens-ko.svg)

2D 차트는 [styles.css](../packages/core/src/styles.css)가 `.tg` 요소에 선언하는 CSS 사용자 정의 속성으로 테마를 적용합니다. 3D 뷰어는 CSS를 읽지 않고 `theme`·`background` 옵션을 받습니다.

```ts
import "@blueheartsworkshop/teeth-graph-react/styles.css"; // -vue, -svelte, -wc 또는 코어 패키지
```

## 라이트와 다크

기본 테마는 `color-scheme: light dark`와 `light-dark()`를 사용하므로 시스템 설정을 따릅니다. 클래스로 한쪽을 강제할 수 있습니다.

```tsx
<AnatomicalTeethGraph className="tg--dark" />;
```

`.tg`가 `color-scheme`을 직접 지정하므로 조상 요소에 지정해도 효과가 없습니다. 프리셋은 색 구성표와 색 값을 직접 고정하며 `.tg--light` / `.tg--dark`보다 우선합니다.

## 프리셋

| `ChartTheme`    | 레이블           | 색 구성표 | 클래스                    |
| --------------- | ---------------- | --------- | ------------------------- |
| `default`       | Default          | system    | (없음)                    |
| `clinical`      | Clinical EMR     | light     | `tg--theme-clinical`      |
| `radiology`     | Radiology Dark   | dark      | `tg--theme-radiology`     |
| `pediatric`     | Pediatric Pastel | light     | `tg--theme-pediatric`     |
| `high-contrast` | High Contrast    | dark      | `tg--theme-high-contrast` |
| `paper`         | Paper Print      | light     | `tg--theme-paper`         |

`CHART_THEMES`는 테마 선택 UI에 쓸 `id`, `label`, `colorScheme`, `previewBg`, `previewFg`, `previewAccent`를 제공합니다. `getThemeClassName(id)`는 클래스 이름을 반환합니다.

통합별 프리셋 적용 방법입니다.

| 통합          | 사용법                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------ |
| React         | `theme="radiology"`                                                                                          |
| Vue           | `class="tg--theme-radiology"`                                                                                |
| Svelte        | `class="tg--theme-radiology"`                                                                                |
| Web Component | 테마 속성이 없고 내부 요소의 클래스는 렌더링마다 초기화됩니다. `teeth-graph .tg { … }`로 토큰을 재정의합니다 |
| Vanilla       | `element.classList.add("tg", getThemeClassName("radiology"))`                                                |

## 토큰 레퍼런스

`default` 값은 `light-dark(밝게, 어둡게)` 쌍입니다.

| 토큰                   | default 밝게 / 어둡게 | clinical  | radiology | pediatric | high-contrast | paper     |
| ---------------------- | --------------------- | --------- | --------- | --------- | ------------- | --------- |
| `--tg-fg`              | `#171717` / `#f5f5f5` | `#0f2942` | `#e2f1ff` | `#3b2f2f` | `#ffffff`     | `#1c1917` |
| `--tg-bg`              | `#fff` / `#151515`    | `#f0f7ff` | `#090f18` | `#fffaf2` | `#000000`     | `#faf8f3` |
| `--tg-axis`            | `currentcolor`        | `#0284c7` | `#38bdf8` | `#fb923c` | `#fde047`     | `#57534e` |
| `--tg-missing`         | `#a12832` / `#ff9b9d` | `#be123c` | `#fb7185` | `#e11d48` | `#ff4d6d`     | `#991b1b` |
| `--tg-primary`         | `#16576c` / `#9ddded` | `#0d9488` | `#2dd4bf` | `#0ea5e9` | `#22d3ee`     | `#3f6212` |
| `--tg-hover-bg`        | `#dbeafe` / `#243b58` | `#bae6fd` | `#16304c` | `#fed7aa` | `#333300`     | `#e7e5e4` |
| `--tg-focus-ring`      | `#164bad` / `#a7c7ff` | `#0369a1` | `#7dd3fc` | `#ea580c` | `#fde047`     | `#292524` |
| `--tg-tooth-fill`      | `#faf8f3` / `#2b313a` | `#ffffff` | `#172436` | `#fffefb` | `#111111`     | `#ffffff` |
| `--tg-tooth-stroke`    | `#64748b` / `#94a3b8` | `#38bdf8` | `#38bdf8` | `#f59e0b` | `#ffffff`     | `#44403c` |
| `--tg-gum-stroke`      | `#f3c6cc` / `#5b343c` | `#cbd5e1` | `#1e293b` | `#fecdd3` | `#52525b`     | `#d6d3d1` |
| `--tg-selected-fill`   | `#2563eb` / `#3b82f6` | `#0284c7` | `#0ea5e9` | `#f97316` | `#fde047`     | `#44403c` |
| `--tg-selected-stroke` | `#1d4ed8` / `#93c5fd` | `#0369a1` | `#bae6fd` | `#c2410c` | `#ffffff`     | `#1c1917` |

`--tg-font-family`(`ui-monospace, monospace`)는 어느 프리셋도 재정의하지 않습니다.

### 상태 토큰

`.tg`에만 선언하며 프리셋은 바꾸지 않습니다.

| 토큰                        | 값        | 적용        |
| --------------------------- | --------- | ----------- |
| `--tg-status-caries`        | `#dc2626` | 치관 채우기 |
| `--tg-status-filled`        | `#2563eb` | 치관 채우기 |
| `--tg-status-crown`         | `#d97706` | 치관 채우기 |
| `--tg-status-implant`       | `#7c3aed` | 치관 채우기 |
| `--tg-status-root-canal`    | `#db2777` | 치관 채우기 |
| `--tg-status-impacted`      | `#0891b2` | 점선 외곽선 |
| `--tg-status-pontic`        | `#4f46e5` | 굵은 외곽선 |
| `--tg-status-retained-root` | `#92400e` | 치관 채우기 |

`--tg-status-healthy`와 `--tg-status-missing`은 없습니다. 정상 치아는 `--tg-tooth-fill`, 결손 치아는 `--tg-missing`을 사용합니다. 채우기 상태(caries, filled, crown, implant, root-canal, retained-root)의 외곽선 색은 스타일시트에 고정되어 있습니다. 격자 차트는 상태 색을 그리지 않습니다.

## 토큰 재정의

토큰은 `.tg`에 직접 선언되므로 `:root`나 조상의 값은 적용되지 않습니다. 라이브러리 CSS 뒤에 더 높은 명시도의 규칙을 불러옵니다.

```css
.my-chart.tg {
  --tg-selected-fill: #6d28d9;
  --tg-status-caries: #b91c1c;
}

/* Web Component */
teeth-graph .tg {
  --tg-fg: #e2f1ff;
  --tg-bg: #090f18;
}
```

격자의 `foreground` / `background` 옵션은 인라인 색을 지정하므로 `--tg-fg` / `--tg-bg`보다 우선합니다. Vue·Svelte·Web Component의 과잉치 배지 목록은 `.tg`가 없는 형제 요소이므로 `.tg__supernumerary`에도 토큰을 지정합니다.

## TOOTH_STATUS_COLORS

| 상태            | 색        |
| --------------- | --------- |
| `healthy`       | `#f4f1ea` |
| `caries`        | `#dc2626` |
| `filled`        | `#2563eb` |
| `crown`         | `#d97706` |
| `implant`       | `#7c3aed` |
| `root-canal`    | `#db2777` |
| `missing`       | `#94a3b8` |
| `impacted`      | `#0891b2` |
| `pontic`        | `#4f46e5` |
| `retained-root` | `#92400e` |

객체는 동결되어 있습니다. 3D 뷰어의 팔레트이며 범례를 만들 때도 쓸 수 있습니다. CSS 토큰을 바꿔도 이 값은 바뀌지 않습니다.

## Canvas 테마

- 컴포넌트가 사용하는 `observeFdiCanvas`는 축과 모든 글리프(유치·결손 포함)를 요소의 computed `color`로 그립니다. 배경은 요소의 CSS 배경입니다.
- `renderFdiCanvas`는 `foreground`(기본 `#000000`)와 `background`(기본 `transparent`)를 직접 받습니다.
- 글꼴은 320 × 80 좌표계의 `bold 24px ui-monospace, monospace`로 고정되며 `--tg-font-family`는 Canvas 글리프에 영향을 주지 않습니다.
- 테마나 색 구성표만 바꾸면 Canvas는 다시 그려지지 않습니다. 다시 마운트하거나(React의 `key={theme}` 등) 다시 그리기를 유발합니다.

## 3D 테마

| `theme`         | 장면 배경 | 선택 색   |
| --------------- | --------- | --------- |
| `default`       | `#f8fafc` | `#2563eb` |
| `clinical`      | `#eef6ff` | `#0284c7` |
| `radiology`     | `#070c14` | `#38bdf8` |
| `pediatric`     | `#fff8ee` | `#f97316` |
| `high-contrast` | `#000000` | `#fde047` |
| `paper`         | `#f5f2eb` | `#44403c` |

CSS 프리셋 값과 일부 다릅니다. `background`(Three.js 색상 문자열)는 장면 배경을 대체합니다. 기본 테마는 시스템 색 구성표를 따르지 않습니다.

접근성 고려 사항은 [ACCESSIBILITY.ko.md](./ACCESSIBILITY.ko.md)를 참조합니다.
