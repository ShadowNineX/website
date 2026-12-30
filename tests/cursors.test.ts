import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { themeConfig } from "@/config/themes";
import { GET, getStaticPaths } from "@/pages/cursors/[image].png";

const hotspots = {
  "0": [2, 2],
  "1": [2, 2],
  "2": [2, 2],
  "3": [2, 2],
  "4": [2, 2],
  "5": [2, 2],
  link: [8, 3],
  text: [13, 16],
} as const;

test("the cursor route generates every cursor frame for every edition", () => {
  const expected = Object.keys(themeConfig.themes)
    .flatMap((edition) => Object.keys(hotspots).map((frame) => `${edition}-${frame}`))
    .sort();
  const paths = getStaticPaths();
  expect(paths.map(({ params }) => params.image).sort()).toEqual(expected);
  for (const { params, props } of paths) {
    expect(params.image).toBe(`${props.edition}-${props.frame}`);
  }
});

test("each emitted cursor PNG has distinct artwork and a visible hotspot", async () => {
  const paths = getStaticPaths();
  const images = new Set<string>();
  const nibs = new Map<string, Set<number>>();
  for (const { props } of paths) {
    const response = await GET({ props });
    expect(response.ok).toBe(true);
    expect(response.headers.get("content-type")).toBe("image/png");

    const bitmap = sharp(Buffer.from(await response.arrayBuffer()));
    const { format, width, height, hasAlpha } = await bitmap.metadata();
    expect({ format, width, height, hasAlpha }).toEqual({ format: "png", width: 32, height: 32, hasAlpha: true });

    const { data, info } = await bitmap.raw().toBuffer({ resolveWithObject: true });
    const pixel = (x: number, y: number) => (y * info.width + x) * info.channels;
    expect(data[pixel(0, 0) + 3]).toBe(0);
    expect(data[pixel(31, 0) + 3]).toBe(0);
    const [x, y] = hotspots[props.frame];
    expect(data[pixel(x, y) + 3]).toBeGreaterThanOrEqual(128);
    if (props.frame !== "link" && props.frame !== "text") {
      const positions = nibs.get(props.edition) ?? new Set<number>();
      positions.add(data.readUInt32BE(pixel(x, y)));
      nibs.set(props.edition, positions);
    }

    images.add(createHash("sha256").update(data).digest("hex"));
  }
  for (const positions of nibs.values()) expect(positions.size).toBe(1);
  expect(images.size).toBe(paths.length);
});
