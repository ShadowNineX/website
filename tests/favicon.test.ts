import { expect, test } from "bun:test";
import sharp from "sharp";
import { buildFavicon } from "@/lib/favicon";

test("the tab icon follows the GitHub image and changes URL only when the image changes", async () => {
  const avatar = async (background: string) => {
    const jpg = await sharp({ create: { width: 96, height: 96, channels: 3, background } }).jpeg().toBuffer();
    return buildFavicon(async () => new Response(new Uint8Array(jpg)));
  };
  const icon = await avatar("red");
  expect(await sharp(icon.png).metadata()).toMatchObject({ format: "png", width: 64, height: 64 });
  expect((await sharp(icon.png).raw().toBuffer())[0]).toBeGreaterThan(250);
  expect(icon.href).toMatch(/^\/favicon\.png\?v=[a-f0-9]{12}$/);
  expect((await avatar("red")).href).toBe(icon.href);
  expect((await avatar("blue")).href).not.toBe(icon.href);
});

test("offline, failed, and invalid avatar responses use the saved GitHub portrait", async () => {
  const fallback = await sharp("src/assets/github-avatar.jpg").resize(64, 64).png().toBuffer();
  for (const request of [
    () => Promise.reject(new Error("offline")),
    async () => new Response(null, { status: 503 }),
    async () => new Response("not an image"),
  ]) {
    expect((await buildFavicon(request)).png.equals(fallback)).toBe(true);
  }
});
