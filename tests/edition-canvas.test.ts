import { expect, test } from "bun:test";
import { editions } from "@/config/editions";
import {
  atmospheres,
  editionAtmosphere,
  editionParallaxTarget,
  editionZoom,
  shouldAnimateEdition,
  summerRippleFrame,
  summerRipplePosition,
} from "@/lib/edition-motion";

test("each edition resolves its own valid atmosphere", () => {
  const keys = Object.keys(editions).sort();
  expect(Object.keys(atmospheres).sort()).toEqual(keys);
  const palettes = new Set<string>();
  for (const key of keys) {
    const scene = editionAtmosphere(key);
    expect(scene).toBe(atmospheres[key as keyof typeof atmospheres]);
    expect(scene.speed).toBeGreaterThan(0);
    expect(scene.colors.every((color) => /^#[0-9a-f]{6}$/.test(color))).toBe(true);
    palettes.add(scene.colors.join());
  }
  expect(palettes.size).toBe(keys.length);
  expect(editionAtmosphere("summer").effect).toBe("ripple");
  expect(editionAtmosphere("winter").effect).toBe("snow");
  expect(editionAtmosphere("new-year").effect).toBe("spark");
  expect(editionAtmosphere("shadow").effect).toBe("rain");
});

test("unknown edition names select the Tails atmosphere", () => {
  for (const name of [undefined, "", "auto", "__proto__", "constructor", "unknown"]) {
    expect(editionAtmosphere(name)).toBe(atmospheres.tails);
  }
});

test("animation requires a visible, nonempty scene with motion enabled", () => {
  const active = { visible: true, documentHidden: false, paused: false, reducedMotion: false, width: 540, height: 360 };
  expect(shouldAnimateEdition(active)).toBe(true);
  for (const override of [
    { visible: false },
    { documentHidden: true },
    { paused: true },
    { reducedMotion: true },
    { width: 0 },
    { height: 0 },
    { width: -1 },
    { width: Infinity },
    { height: NaN },
  ]) {
    expect(shouldAnimateEdition({ ...active, ...override })).toBe(false);
  }
});

test("parallax tracks the scene within a small physical range", () => {
  expect(editionParallaxTarget(0, 0, 250, 300, 800)).toEqual({ x: 0, y: 0 });
  expect(editionParallaxTarget(0.5, 0.5, 250, 300, 800)).toEqual({ x: 4.5, y: 3 });
  expect(editionParallaxTarget(-8, -8, -2000, 300, 800)).toEqual({ x: -9, y: -15 });
  expect(editionParallaxTarget(8, 8, 2000, 300, 800)).toEqual({ x: 9, y: 15 });
  expect(editionParallaxTarget(NaN, Infinity, NaN, 300, 0)).toEqual({ x: 0, y: 0 });
});

test("lake glints follow their image crop, zoom and translation", () => {
  const full = { width: 1440, height: 960, offsetX: 0, offsetY: 0, zoom: 1, focusX: 0.5, focusY: 0.5 };
  const ripple = (viewport: typeof full) => summerRipplePosition(2, 0.5, 0.5, summerRippleFrame(viewport));
  const natural = ripple(full);
  expect(natural.x).toBeCloseTo(1224);
  expect(natural.y).toBeCloseTo(374.4);

  const landscapeCrop = ripple({ ...full, height: 480 });
  expect(landscapeCrop.x).toBeCloseTo(natural.x);
  expect(landscapeCrop.y).toBeCloseTo(natural.y - 240);

  const lowFocalPoint = ripple({ ...full, height: 480, focusY: 0.62 });
  expect(lowFocalPoint.y).toBeCloseTo(natural.y - 297.6);

  const portraitCrop = ripple({ ...full, width: 720 });
  expect(portraitCrop.x).toBeCloseTo(natural.x - 360);
  expect(portraitCrop.y).toBeCloseTo(natural.y);

  const animated = ripple({ ...full, offsetX: 9, offsetY: -15, zoom: editionZoom });
  expect(animated.x).toBeCloseTo(720 + 504 * editionZoom + 9);
  expect(animated.y).toBeCloseTo(480 - 105.6 * editionZoom - 15);
});
