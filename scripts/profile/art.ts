import { readFileSync } from "node:fs";
import sharp from "sharp";
import { readers } from "@/config/journal";
import { profileAssets } from "./data";

export type Note = { title: string; date: string; image: string; url: string; site: string };
const read = (file: string) => readFileSync(file, "utf8");
const uri = (data: Buffer, format = "image/webp") => `data:${format};base64,${data.toString("base64")}`;
const art = (name: string) => "src/assets/journal/" + name;

// The Shadow overrides in seasons.css supply both the night colors and book materials.
export function palette(styles: string) {
  const declarations = [...styles.matchAll(/:root\[data-theme="shadow"\]\s*\{([^}]+)\}/g)]
    .map(match => match[1]).join("");
  const values = new Map([...declarations.matchAll(/--([\w-]+):\s*(#[\da-fA-F]+);/g)].map(m => [m[1],m[2]]));
  const color = (name: string) => {
    const token = values.get(name);
    if (!token) throw new Error("Missing Shadow token " + name);
    return token;
  };
  return {
    ink: color("ink"), stock: color("stock"), red: color("pen"), faint: color("faded"), coral: color("coral"),
    night: color("night-deep"), cloth: color("cloth"), tape: color("tape"), rule: color("rule"),
  };
}

// Resolve source files once during the Astro build. Daily refreshes only need this private bundle.
export async function prepareArt() {
  const note: Note = JSON.parse(read("dist/github/note.json"));
  if (!/^\/_astro\/[\w.-]+\.webp$/.test(note.image)) throw new Error("Missing local journal print");
  const font = (family: string, file: string, weight: string) => {
    const src = uri(readFileSync("src/assets/fonts/" + file + ".woff2"), "font/woff2");
    return `@font-face{font-family:${family};font-weight:${weight};src:url("${src}") format("woff2")}`;
  };
  const lettering = font("hand","caveat","400 700") + font("body","source-sans-3-normal","200 900");
  const display = font("name","yellowtail","400") + font("project","bricolage-grotesque-normal","200 800");
  const rings = read(art("binding.svg")).replace(/<\/?svg[^>]*>/g, "");
  const corners = read(art("corners.svg")).match(/<defs>([\s\S]+?)<\/defs>/)?.[1];
  if (!corners) throw new Error("Missing brass photo corners");
  const friends = await Promise.all(readers.map(async ({id, offset}) => ({
    data: uri(await sharp(art("friends/" + id + ".webp")).resize({width:180, withoutEnlargement:true})
      .webp({quality:89}).toBuffer()), offset,
  })));
  const response = await fetch(profileAssets + "/main/assets/shadow-footer.png", {signal: AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error("Missing profile footer: " + response.status);
  const footer = uri(await sharp(Buffer.from(await response.arrayBuffer())).resize({width:1500, withoutEnlargement:true})
    .webp({quality:90}).toBuffer());
  const brothers = uri(await sharp(art("brothers.png")).resize({width:1000, withoutEnlargement:true})
    .webp({quality:92}).toBuffer());
  return {
    note, cover: uri(readFileSync("dist" + note.image)), colors: palette(read("src/styles/seasons.css")),
    lettering, display, rings, corners, friends, footer, brothers,
    plate: uri(readFileSync("public/editions/shadow.webp")),
    cassette: uri(readFileSync(art("cassette.webp"))), grain: uri(readFileSync(art("paper.webp"))),
  };
}

export type Artwork = Awaited<ReturnType<typeof prepareArt>>;
