import type { editions } from "@/config/editions";

type Effect = "dust" | "gleam" | "petal" | "ripple" | "leaf" | "snow" | "ember" | "spark" | "rain";
export type Atmosphere = {
  effect: Effect;
  colors: [string, string, string];
  speed: number;
  light?: [x: number, y: number, color: string];
};

export const atmospheres = {
  tails: { effect: "dust", colors: ["#ffe0a0", "#ffba76", "#bbdfff"], speed: 0.6, light: [0.65, 0.52, "#ffc37c"] },
  gta6: { effect: "gleam", colors: ["#ff90d4", "#ffa67e", "#8ef8eb"], speed: 1.1, light: [0.79, 0.62, "#ff80bc"] },
  shadow: { effect: "rain", colors: ["#ff584c", "#e63126", "#ffc2b3"], speed: 1.6, light: [0.85, 0.22, "#f33e29"] },
  spring: { effect: "petal", colors: ["#ffd4e3", "#ffe4be", "#fff1ea"], speed: 0.75 },
  summer: { effect: "ripple", colors: ["#ffe4a3", "#c3fff4", "#ffb18a"], speed: 0.8 },
  autumn: { effect: "leaf", colors: ["#ffbb6e", "#e77750", "#ffdc8a"], speed: 1 },
  winter: { effect: "snow", colors: ["#effaff", "#b9e5ff", "#fff4d6"], speed: 0.7, light: [0.69, 0.29, "#ffc47c"] },
  valentine: { effect: "petal", colors: ["#ffafbc", "#ffe4e7", "#fb839e"], speed: 0.55 },
  "lunar-new-year": { effect: "ember", colors: ["#ffc773", "#ff9164", "#fff0bc"], speed: 0.65, light: [0.35, 0.32, "#ff9164"] },
  easter: { effect: "dust", colors: ["#fff2ad", "#e7ffc1", "#ffe0e8"], speed: 0.5 },
  halloween: { effect: "ember", colors: ["#ffba61", "#f88542", "#cfadfa"], speed: 0.85, light: [0.47, 0.67, "#ff9d55"] },
  hanukkah: { effect: "gleam", colors: ["#fff2ba", "#ffe09b", "#bbd5ff"], speed: 0.45, light: [0.5, 0.51, "#ffe09b"] },
  christmas: { effect: "snow", colors: ["#fff8dd", "#d9f4ed", "#ffd796"], speed: 0.55, light: [0.45, 0.63, "#ffd796"] },
  "new-year": { effect: "spark", colors: ["#ffd897", "#f8aedb", "#b8ddff"], speed: 0.75 },
  diwali: { effect: "ember", colors: ["#ffce74", "#ffd9ad", "#ff986f"], speed: 0.55, light: [0.52, 0.49, "#ffbd68"] },
  "eid-al-fitr": { effect: "gleam", colors: ["#ffecaf", "#e1fbda", "#ffd8bb"], speed: 0.5 },
  "eid-al-adha": { effect: "dust", colors: ["#fff0c7", "#f5cf9e", "#def5db"], speed: 0.65 },
} satisfies Record<keyof typeof editions, Atmosphere>;

export function editionAtmosphere(name: string | undefined): Atmosphere {
  return name && Object.hasOwn(atmospheres, name)
    ? atmospheres[name as keyof typeof atmospheres]
    : atmospheres.tails;
}

type AnimationState = {
  visible: boolean;
  documentHidden: boolean;
  paused: boolean;
  reducedMotion: boolean;
  width: number;
  height: number;
};

export function shouldAnimateEdition({ visible, documentHidden, paused, reducedMotion, width, height }: AnimationState): boolean {
  return visible && !documentHidden && !paused && !reducedMotion
    && Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0;
}

const clampDepth = (number: number) => Number.isFinite(number) ? Math.max(-1, Math.min(1, number)) : 0;
export const editionZoom = 1.09;

export function editionParallaxTarget(pointerX: number, pointerY: number, top: number, height: number, viewportHeight: number) {
  const relativeCenter = viewportHeight > 0 ? (top + height / 2 - viewportHeight / 2) / viewportHeight : 0;
  return {
    x: clampDepth(pointerX) * 9,
    y: clampDepth(pointerY) * 6 + clampDepth(relativeCenter * 1.5) * 9,
  };
}

// Coordinates in summer.webp. The three lanes stay clear of the dock, bottle and ladder.
const waterLanes = [
  { x: 0.46, y: 0.33, width: 0.08, height: 0.08 },
  { x: 0.60, y: 0.33, width: 0.05, height: 0.11 },
  { x: 0.75, y: 0.33, width: 0.20, height: 0.12 },
];

type SummerViewport = {
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  zoom: number;
  focusX: number;
  focusY: number;
};

export function summerRippleFrame({ width, height, offsetX, offsetY, zoom, focusX, focusY }: SummerViewport) {
  const imageWidth = Math.max(width, height * 1.5);
  const imageHeight = Math.max(height, width / 1.5);
  return {
    x: width / 2 + ((width - imageWidth) * focusX - width / 2) * zoom + offsetX,
    y: height / 2 + ((height - imageHeight) * focusY - height / 2) * zoom + offsetY,
    width: imageWidth * zoom,
    height: imageHeight * zoom,
  };
}

export function summerRipplePosition(index: number, x: number, y: number, frame: ReturnType<typeof summerRippleFrame>) {
  const lane = waterLanes[index % waterLanes.length];
  return {
    x: frame.x + (lane.x + x * lane.width) * frame.width,
    y: frame.y + (lane.y + y * lane.height) * frame.height,
  };
}
