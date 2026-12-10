import { describe, expect, test } from "bun:test";
import { canonicalUrlForPath, normalizeRoutePath } from "../src/lib/routes";

describe("route normalization", () => {
  test("normalizes static page suffixes and trailing slashes", () => {
    expect(normalizeRoutePath("/blog/index.html")).toBe("/blog");
    expect(normalizeRoutePath("/blog/hello-world.html")).toBe("/blog/hello-world");
    expect(normalizeRoutePath("/linktree///")).toBe("/linktree");
  });

  test("preserves embedded periods and suffix handling order", () => {
    expect(normalizeRoutePath("/blog/atom.xml")).toBe("/blog/atom.xml");
    expect(normalizeRoutePath("/blog.html/")).toBe("/blog.html");
    expect(normalizeRoutePath("/blog/index.html.backup")).toBe("/blog/index.html.backup");
  });

  test("keeps the canonical home URL at the origin", () => {
    const site = new URL("https://shadownine.dev/");
    expect(normalizeRoutePath("")).toBe("/");
    expect(normalizeRoutePath("/index.html")).toBe("/");
    expect(canonicalUrlForPath("/index.html", site)).toBe("https://shadownine.dev");
    expect(canonicalUrlForPath("/blog/index.html", site)).toBe("https://shadownine.dev/blog");
  });
});
