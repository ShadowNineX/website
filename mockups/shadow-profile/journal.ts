import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import sharp from "sharp";
import { editions } from "../../src/config/editions";
import { brand, date, escape, hello, intro, read, root, site, type Profile } from "./profile";

const version = "shadow";
const asset = (path: string) => resolve(root, path);
const journal = "src/assets/journal/";
const image = (data: string, x: number, y: number, w: number, h: number, fit = "xMidYMid meet") =>
  `<image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}" href="${data}"/>`;
const inline = (path: string, mime: string) =>
  `data:${mime};base64,${readFileSync(asset(path)).toString("base64")}`;

function palette() {
  const blocks = [...read("src/styles/seasons.css").matchAll(/:root\[data-theme="([^"]+)"\]\s*\{([^}]+)\}/g)]
    .filter(match => match[1] === version).map(match => match[2]).join("");
  const tokens = Object.fromEntries([...blocks.matchAll(/--([\w-]+):\s*(#[\da-fA-F]+);/g)]
    .map(match => [match[1], match[2]]));
  const color = (name: string) => {
    if (!tokens[name]) throw new Error("Missing Shadow color " + name);
    return tokens[name];
  };
  return { ink: color("ink"), stock: color("stock"), red: color("pen"), faint: color("faded"),
    night: color("night-deep"), cloth: color("cloth"), tape: color("tape"), rule: color("rule") };
}

// Each image carries its own local fonts and art. No external loads in GitHub's image context.
async function sources(data: Profile) {
  const faces = [
    ["name", "yellowtail", "400"], ["hand", "caveat", "400 700"],
    ["body", "source-sans-3-normal", "200 900"], ["project", "bricolage-grotesque-normal", "200 800"],
  ].map(([font, file, weight]) =>
    `@font-face{font-family:${font};font-weight:${weight};src:url("${inline("src/assets/fonts/" + file + ".woff2","font/woff2")}") format("woff2")}`).join("");
  const note = await sharp(asset(data.note.img)).resize(740, 330, { position: "north" }).webp({quality: 84}).toBuffer();
  const rings = read(journal + "binding.svg").replace(/<\/?svg[^>]*>/g, "");
  const friends = [...read("src/components/BookFriends.astro").matchAll(/\{ image: (\w+), name: "[^"]+", offset: (\d+) \}/g)]
    .map(m => ({ data: inline(journal + "friends/" + m[1] + ".webp", "image/webp"), offset: Number(m[2]) }));
  return { faces, rings, friends, note: "data:image/webp;base64," + note.toString("base64"),
    plate: inline("public/editions/" + version + ".webp", "image/webp"),
    cassette: inline(journal + "cassette.webp", "image/webp"),
    grain: inline(journal + "paper.webp", "image/webp") };
}

// Approximate advance widths for wrapping at a word boundary. Full strings stay in the README.
function lines(value: string, width: number, count: number) {
  const result: string[] = [];
  let line = "", size = 0;
  for (const char of value.trim().replace(/\s+/gu, " ")) {
    const advance = /[ .:,;!'ilI|]/.test(char) ? .26 : /[mwWM@]|[^\x00-\u02ff]/.test(char) ? .91
      : /[A-Z0-9]/.test(char) ? .59 : .495;
    if (size + advance > width) {
      const breakAt = line.lastIndexOf(" ");
      const end = breakAt < line.length * .55 ? line.length : breakAt;
      if (result.length === count - 1) {
        result.push(line.slice(0, end).trimEnd().replace(/[.,;:]+$/, "") + "…");
        return result;
      }
      result.push(line.slice(0, end).trimEnd());
      line = line.slice(end).trimStart();
      size = line.length * .56;
    }
    line += char;
    size += advance;
  }
  return [...result, line];
}

export async function render(data: Profile) {
  const source = await sources(data);
  const c = palette();
  function draw(small: boolean) {
    const w = small ? 360 : 880;
    const h = small ? 1146 : 860;
    const hinge = small ? 211 : 308;
    const left = small ? 33 : 46;
    const right = small ? 336 : 398;
    const sheet = small ? 33 : 484;
    const text = (x: number, y: number, content: string, size: number, family = "body",
      weight = 450, color = c.ink, anchor = "start") =>
      `<text x="${x}" y="${y}" font-family="${family},sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${escape(content)}</text>`;
    const rule = (x: number, y: number, length: number, color = c.rule) =>
      `<path d="M${x} ${y}h${length}" stroke="${color}" stroke-width="1.25" stroke-dasharray="4 4"/>`;
    const section = (x: number, y: number, label: string) =>
      text(x, y, label, small ? 32 : 37, "hand", 700, c.red);
    const para = (x: number, y: number, content: string, width: number, count: number, size: number, color = c.faint) =>
      lines(content, (width - 7) / size, count).map((part,i) =>
        text(x, y + i * (size + 4), part, size, "body", 450, color)).join("");
    const benchY = small ? 332 : 365;
    const entries = data.projects.slice(0, 3).map((repo, i) => {
      const y = benchY + (small ? 39 : 46) + i * (small ? 110 : 113);
      const label = [repo.language, date(repo.pushed_at)].filter(Boolean).join(" · ");
      const copy = repo.description || repo.name;
      const fontSize = small ? 16 : 17;
      const height = lines(copy, (right-left-7)/fontSize, 3).length;
      return text(left, y, lines(repo.name, small ? 8.7 : 9.9, 1)[0]!, small ? 21 : 23, "project", 720)
        + text(right, y, lines(label, 8, 1)[0]!, small ? 14 : 16, "body", 530, c.faint, "end")
        + para(left, y + 24, copy, right - left, 3, fontSize)
        + (i < 2 ? rule(left, y + (height === 3 ? 79 : 68), right - left) : "");
    }).join("");
    const printY = small ? 760 : 403;
    const printWidth = small ? 298 : 342;
    const ph = small ? 130 : 148;
    const bottom = printY + ph + 35;
    const radioY = bottom + (small ? 52 : 65);
    const art = `<g transform="translate(${sheet + 2} ${printY}) rotate(-1.6 ${printWidth/2} ${ph/2})">
      <rect x="2" y="5" width="${printWidth}" height="${ph+40}" fill="#000" opacity=".34" filter="url(#drop)"/>
      <rect width="${printWidth}" height="${ph+40}" fill="${c.ink}"/>
      ${image(source.note, 7, 7, printWidth-14, ph, "xMidYMid slice")}
      <rect x="${printWidth/2-45}" y="-10" width="90" height="22" fill="${c.tape}" transform="rotate(4 ${printWidth/2} 0)"/>
      ${text(12, ph+30, lines(data.note.title, small ? 10.1 : 11.6, 1)[0]!, small ? 18 : 20, "project", 700, c.stock)}
      ${text(printWidth-13, ph+30, date(data.note.date), 19, "hand", 700, c.cloth, "end")}
    </g>`;
    const music = section(sheet, radioY, "On the radio")
      + image(source.cassette, sheet - 9, radioY + 9, small ? 111 : 132, small ? 77 : 87)
      + text(sheet + (small ? 104 : 127), radioY+36, lines(data.track?.title ?? "Last.fm", 8.7, 1)[0]!,
          small ? 19 : 21, "project", 720)
      + text(sheet + (small ? 104 : 127), radioY+61, lines(data.track?.artist ?? "History unavailable", 10, 1)[0]!,
          small ? 17 : 18, "body", 470, c.faint);
    const rowWidth = small ? 331 : 539;
    const step = rowWidth/source.friends.length;
    const faces = source.friends.map((item, index) =>
      image(item.data, (w-rowWidth)/2+step*(index-.06), h-27-step*(1.12-item.offset/100), step*1.12, step*1.12, "xMidYMax meet")).join("");
    const spine = small ? 3 : w/2;
    const binding = Array.from({ length: small ? 11 : 6 }, (_, i) =>
      `<use href="#ring" transform="translate(${spine} ${hinge+46+i*(small?84:72)}) scale(${small ? .62 : .87})"/>`).join("");
    const greeting = small
      ? text(19, 122, brand, 41, "name", 400) + text(24, 155, hello, 25, "hand", 700, c.red)
        + para(left, 255, intro, right-left, 3, 18, c.ink)
      : text(41, 126, brand, 81, "name", 400) + text(50, 180, hello, 36, "hand", 700, c.red)
        + para(50, 216, intro, 358, 3, 20, c.ink);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title description">
    <title id="title">${escape(brand + " · " + editions[version].title)}</title>
    <desc id="description">${escape(editions[version].caption + ". " + intro + " " + data.projects.slice(0,3).map(p=>p.name).join(", "))}</desc>
    <defs>
      <style>${source.faces}</style>
      <clipPath id="print"><rect width="${w}" height="${hinge}"/></clipPath>
      <pattern id="grain" patternUnits="userSpaceOnUse" width="370" height="370">
        ${image(source.grain,0,0,370,370)}
      </pattern>
      <g id="ring" transform="translate(-28 -39)">${source.rings}</g>
      <filter id="drop"><feGaussianBlur stdDeviation="3"/></filter>
      <linearGradient id="spine">
        <stop stop-color="#000" stop-opacity="0"/><stop offset=".44" stop-color="#000" stop-opacity=".42"/>
        <stop offset=".5" stop-color="#000" stop-opacity=".85"/><stop offset=".6" stop-color="#000" stop-opacity=".38"/>
        <stop offset="1" stop-color="#000" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="shade">
        <stop stop-color="#090708"/><stop offset=".31" stop-color="#090708" stop-opacity=".99"/>
        <stop offset=".49" stop-color="#090708" stop-opacity=".64"/><stop offset=".66" stop-color="#090708" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="seam" x2="0" y2="1">
        <stop stop-color="${c.ink}" stop-opacity=".19"/><stop offset=".35" stop-color="${c.night}" stop-opacity="0"/>
        <stop offset="1" stop-color="${c.night}" stop-opacity=".52"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="${c.stock}"/>
    <rect width="${w}" height="${h}" fill="url(#grain)" style="mix-blend-mode:overlay" opacity=".14"/>
    <rect x="${spine-42}" width="84" height="${h-30}" fill="url(#spine)"/>
    ${binding}
    <g clip-path="url(#print)">
      <rect width="${w}" height="${hinge}" fill="${c.night}"/>
      ${image(source.plate,small?0:145,small?-9:-41,small?360:735,small?240:490)}
      <rect width="${w}" height="${hinge}" fill="url(#shade)"/>
    </g>
    ${greeting}
    <rect y="${hinge}" width="${w}" height="12" fill="${c.cloth}"/>
    <rect y="${hinge}" width="${w}" height="16" fill="url(#seam)"/>
    ${rule(0,hinge+5,w,c.faint + "88")}
    ${section(left, benchY, "On my bench")}
    ${entries}
    ${text(left,small?687:750,`${data.projects.length} projects across ${data.languages.size} languages`,small?20:23,"hand",650,c.red)}
    ${section(sheet, small?736:365, "Latest note")}
    ${art}
    ${music}
    ${faces}
    <rect y="${h-30}" width="${w}" height="30" fill="${c.cloth}"/>
    <rect y="${h-30}" width="${w}" height="30" fill="url(#seam)"/>
    ${rule(0,h-24,w,c.faint + "85")}
    ${text(w/2,h-5,new URL(site).hostname,15,"body",620,c.ink,"middle")}
    </svg>`;
  }
  // A second spread keeps the chart and the supplied Brothers print legible on a phone.
  const brothers = "data:image/webp;base64," + (await sharp(resolve(import.meta.dir, "brothers.png"))
    .resize({width: 1000, withoutEnlargement: true}).webp({quality: 92}).toBuffer()).toString("base64");
  const footerResponse = await fetch(data.footer, { signal: AbortSignal.timeout(12000),
    headers: { "Cache-Control": "no-cache" } });
  if (!footerResponse.ok) throw new Error("The Shadow footer could not be loaded");
  const footer = "data:image/webp;base64," + (await sharp(Buffer.from(await footerResponse.arrayBuffer()))
    .resize({width: 1500, withoutEnlargement: true}).webp({quality: 90}).toBuffer()).toString("base64");

  function ledger(small: boolean) {
    const w = small ? 360 : 880, h = small ? 672 : 412;
    const x = small ? 34 : 45, size = small ? 295 : 350;
    const fold = small ? 3 : 440;
    const pages = Array.from({length:small?8:5}, (_,i) =>
      `<use href="#ring" transform="translate(${fold} ${49 + i * (small?79:76)}) scale(${small ? .62 : .87})"/>`).join("");
    const list = data.counts.slice(0,5);
    const rest = data.counts.slice(5).reduce((sum, [, count]) => sum + count, 0);
    if (rest) list.push(["Other languages", rest]);
    const max = Math.max(...list.map(([, count]) => count));
    const graph = list.map(([name, count], i) => {
      const y = 124 + i*43;
      const color = [c.red, c.faint, "#e65a5d"][i%3];
      return `<g transform="translate(${x} ${y})">
        <text>${escape(name)}</text><text x="${size}" text-anchor="end">${count}</text>
        <rect y="9" width="${size}" height="6" rx="3" fill="${c.rule}"/>
        <rect y="9" width="${size*count/max}" height="6" rx="3" fill="${color}"/>
      </g>`;
    }).join("");
    const bx = small ? 33 : 485, by = small ? 404 : 56;
    const printWidth = small ? 300 : 350;
    const printHeight = printWidth * .56;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <title>Chaos Ledger and Brothers</title>
      <defs>
        <style>${source.faces} .hand{font:700 ${small ? 32 : 37}px hand,sans-serif;fill:${c.red}}</style>
        <g id="ring" transform="translate(-28 -39)">${source.rings}</g>
        <linearGradient id="spine"><stop stop-opacity="0"/><stop offset=".5" stop-opacity=".73"/><stop offset="1" stop-opacity="0"/></linearGradient>
        <pattern id="grain" patternUnits="userSpaceOnUse" width="370" height="370">${image(source.grain,0,0,370,370)}</pattern>
      </defs>
      <rect width="${w}" height="${h}" fill="${c.stock}"/>
      <rect width="${w}" height="${h}" fill="url(#grain)" style="mix-blend-mode:overlay" opacity=".14"/>
      <rect x="${fold-40}" width="80" height="${h}" fill="url(#spine)"/>${pages}
      <rect width="${w}" height="12" fill="${c.cloth}"/>
      <path d="M0 5H${w}" stroke="${c.faint}" opacity=".58" stroke-dasharray="4 4"/>
      <g fill="${c.ink}" font-family="body,sans-serif" font-weight="550" font-size="${small?16:18}">
        <text x="${x}" y="56" class="hand">Chaos Ledger</text>
        <text x="${x}" y="86" fill="${c.faint}">${data.projects.length} public projects by primary language</text>
        ${graph}
        <text x="${bx}" y="${by}" class="hand">Two hedgehogs.</text>
        <g transform="translate(${bx} ${by+27}) rotate(1.7 ${printWidth/2} ${printHeight/2})">
          <rect x="-7" y="-7" width="${printWidth+14}" height="${printHeight+49}" fill="${c.ink}"/>
          <rect width="${printWidth}" height="${printHeight}" fill="${c.night}"/>
          ${image(brothers,0,0,printWidth,printHeight)}
          <rect x="${printWidth*.36}" y="-18" width="${printWidth*.28}" height="23" transform="rotate(-5 ${printWidth/2} 0)" fill="${c.tape}"/>
          <text x="${printWidth/2}" text-anchor="middle" y="${printHeight+31}" fill="${c.cloth}" font-family="hand" font-size="26" font-weight="700">One room.</text>
        </g>
      </g>
      <rect y="${h-16}" width="${w}" height="16" fill="${c.cloth}"/>
      <path d="M0 ${h-9}H${w}" stroke="${c.faint}" opacity=".65" stroke-dasharray="4 4"/>
    </svg>`;
  }
  const corners = read(journal+"corners.svg").split("</defs>")[0]!.split("<defs>")[1]!;
  const end = `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="452" viewBox="0 0 880 452">
    <title>Shadow in a red orbit</title>
    <defs>${corners}</defs>
    <rect width="880" height="452" fill="${c.cloth}"/>
    <rect x="6" y="6" width="868" height="440" fill="${c.night}" stroke="${c.faint}" stroke-dasharray="5 6"/>
    ${image(footer,14,13,852,426)}
    <use href="#plate"/><use href="#plate" transform="translate(880 0) rotate(90)"/>
    <use href="#plate" transform="translate(880 452) rotate(180)"/><use href="#plate" transform="translate(0 452) rotate(270)"/>
  </svg>`;
  return new Map([
    ["shadow.svg", draw(false)], ["shadow-compact.svg", draw(true)],
    ["ledger.svg", ledger(false)], ["ledger-compact.svg", ledger(true)], ["closing.svg",end],
  ]);
}
