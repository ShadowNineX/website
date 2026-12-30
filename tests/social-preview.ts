// Run after the production build. Chat crawlers only see the initial HTML.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import sharp from "sharp";

const pages = readdirSync("dist", { recursive: true, encoding: "utf8" }).filter(file => file.endsWith(".html"));
assert(pages.includes("index.html"), "Run bun run build first");
for (const file of pages) {
  const tags = new Map<string, string>();
  new HTMLRewriter().on("head meta", {
    element(element) {
      const key = element.getAttribute("name") ?? element.getAttribute("property");
      if (!key || !["theme-color", "og:type", "og:image", "twitter:card", "twitter:image"].some(prefix => key.startsWith(prefix))) return;
      assert(!tags.has(key), `${file} has duplicate ${key}`);
      tags.set(key, element.getAttribute("content") ?? "");
    },
  }).transform(await Bun.file(`dist/${file}`).text());

  assert.equal(tags.get("theme-color"), "#ff655f", file);
  assert.equal(tags.get("twitter:card"), "summary_large_image", file);
  const image = new URL(tags.get("og:image")!);
  assert.equal(image.origin, "https://shadownine.dev", file);
  assert.equal(tags.get("twitter:image"), image.href, file);
  assert(tags.get("og:image:alt")?.trim(), file);
  if (file === "index.html") assert.equal(image.pathname, "/og/shadow.jpg");
  if (file === "blog.html") assert.equal(image.pathname, "/og/blog.png");
  const { width, height, format } = await sharp(`dist${image.pathname}`).metadata();
  if (tags.get("og:type") === "article") {
    assert(width >= 300 && height >= 157, file);
    assert(Math.abs(width / height - 1200 / 630) < 0.01, file);
  } else {
    assert.equal(width, 1200, file);
    assert.equal(height, 630, file);
  }
  assert.equal(tags.get("og:image:width"), String(width), file);
  assert.equal(tags.get("og:image:height"), String(height), file);
  assert.equal(tags.get("og:image:type"), `image/${format}`, file);
}
console.log(`Verified ${pages.length} social previews and their local images.`);
