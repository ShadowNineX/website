import { expect, test } from "bun:test";
import { spotify } from "@/config/spotify";
import { musicImage } from "@/lib/music-image";

const style = (tokens: Record<string, string>) => ({
  getPropertyValue: (name: string) => tokens[name] ?? "",
});

test("Spotify changes the frame and bars without modifying the cover or profile", () => {
  const palette = style({ "--record": " #17090b", "--solar": "#ff7468" });
  const image = musicImage(spotify.artwork, "spotify", palette);
  const { searchParams } = new URL(image);
  expect(searchParams.get("background_color")).toBe("17090b");
  expect(searchParams.get("bar_color")).toBe("ff7468");
  expect(searchParams.get("cover_image")).toBe("true");
  expect(searchParams.get("uid")).toBe(new URL(spotify.href).pathname.slice("/user/".length));
  expect(musicImage(image, "spotify", palette)).toBe(image);
});

test("a narrow Last.fm print keeps its paper transparent and uses the edition inks", () => {
  const palette = style({ "--ink": "#fff5ee", "--pen": "#ff8078", "--faded": "#d9bdbb", "--rubric": "#ffa492" });
  const src = "https://example.org/svg?theme=transparent&stats=block-center&width=360";
  const image = musicImage(src, "lastfm", palette, 280);
  expect(Object.fromEntries(new URL(image).searchParams)).toEqual({
    theme: "transparent", stats: "block-center", width: "280",
    text_color: "fff5ee", artist_color: "ff8078", accent_color: "ff8078",
    meta_color: "d9bdbb", loved_color: "ffa492",
  });
});

test("unresolved or invalid tokens preserve the provider fallback", () => {
  const invalid = style({ "--solar": "url(unknown)", "--record": "transparent" });
  expect(musicImage(spotify.artwork, "spotify", invalid)).toBe(spotify.artwork);
});
