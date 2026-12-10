import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import sharp from "sharp";
import { editionEntries } from "../src/config/editions";

test("the public illustration set has one valid, unique cover per generated edition", async () => {
  const folder = new URL("../public/editions/", import.meta.url);
  // GTA6 uses existing source artwork bundled by the WorldPlate component.
  const plates = editionEntries.filter(([id]) => id !== "gta6");
  expect((await readdir(folder)).sort()).toEqual(plates.map(([id]) => `${id}.webp`).sort());
  const fingerprints = new Set<string>();
  for (const [id, edition] of plates) {
    const bytes = await readFile(new URL(`${id}.webp`, folder));
    const { width, height, format } = await sharp(bytes).metadata();
    expect(format).toBe("webp");
    expect(width ?? 0).toBeGreaterThanOrEqual(900);
    expect(height ?? 0).toBeGreaterThanOrEqual(600);
    expect(edition.caption.trim().length).toBeGreaterThan(0);
    fingerprints.add(createHash("sha256").update(bytes).digest("hex"));
  }
  expect(fingerprints.size).toBe(plates.length);
});
