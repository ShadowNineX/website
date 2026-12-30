import type { Artwork } from "./art";
import type { Profile } from "./data";
import { escape } from "./type";

export const image = (data: string, x: number, y: number, w: number, h: number, fit = "xMidYMid meet") =>
  `<image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}" href="${data}"/>`;

export function frame(source: Artwork, small: boolean, height: number, top: number, title: string) {
  const c = source.colors;
  const w = small ? 360 : 880;
  const spine = small ? 3 : w/2;
  const left = small ? 33 : 46;
  const right = small ? 336 : 398;
  const sheet = small ? left : 484;
  const text = (x: number, y: number, content: string, size: number, family = "body",
    weight = 450, color = c.ink, anchor = "start") =>
    `<text x="${x}" y="${y}" font-family="${family},sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${escape(content)}</text>`;
  const rule = (x: number, y: number, length: number, color = c.rule) =>
    `<path d="M${x} ${y}h${length}" stroke="${color}" stroke-width="1.25" stroke-dasharray="4 4"/>`;
  const heading = (x: number, y: number, label: string) =>
    text(x, y, label, small ? 32 : 37, "hand", 700, c.red);
  const cloth = (y: number, depth: number) => `
    <rect y="${y}" width="${w}" height="${depth}" fill="${c.cloth}"/>
    <rect y="${y}" width="${w}" height="${depth}" fill="url(#seam)"/>
    ${rule(0,y+6,w,c.faint + "88")}`;
  function page(count: number, spacing: number, body: string) {
    const rings = Array.from({length: count}, (_, i) =>
      `<use href="#ring" transform="translate(${spine} ${top+46+i*spacing}) scale(${small ? .62 : .87})"/>`).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${height}" viewBox="0 0 ${w} ${height}" role="img" aria-labelledby="title">
      <title id="title">${escape(title)}</title>
      <defs>
        <style>${source.lettering}${top ? source.display : ""}</style>
        <clipPath id="print"><rect width="${w}" height="${top}"/></clipPath>
        <pattern id="grain" patternUnits="userSpaceOnUse" width="370" height="370">
          ${image(source.grain,0,0,370,370)}
        </pattern>
        <g id="ring" transform="translate(-28 -39)">${source.rings}</g>
        <filter id="drop"><feGaussianBlur stdDeviation="3"/></filter>
        <linearGradient id="spine">
          <stop stop-opacity="0"/><stop offset=".44" stop-opacity=".42"/>
          <stop offset=".5" stop-opacity=".85"/><stop offset=".6" stop-opacity=".38"/>
          <stop offset="1" stop-opacity="0"/>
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
      <rect width="${w}" height="${height}" fill="${c.stock}"/>
      <rect width="${w}" height="${height}" fill="url(#grain)" style="mix-blend-mode:overlay" opacity=".14"/>
      <rect x="${spine-42}" width="84" height="${height}" fill="url(#spine)"/>
      ${rings}${body}
    </svg>`;
  }
  return { c, w, left, right, sheet, text, heading, rule, cloth, page };
}

export function ledgerRows(counts: Profile["counts"]) {
  if (counts.length <= 6) return counts;
  const grouped = counts.slice(5);
  const label = grouped.some(([name]) => name === "Unspecified") ? "Other projects" : "Other languages";
  const remaining = grouped.reduce((sum, [, count]) => sum + count, 0);
  return [...counts.slice(0,5), [label, remaining] as [string, number]];
}

export function drawLedger(art: Artwork, data: Profile, small: boolean) {
  const rows = ledgerRows(data.counts);
  const unused = small ? (6 - rows.length) * 43 : 0;
  const height = small ? 672 - unused : 412;
  const { c, left, sheet, text, heading, cloth, page } = frame(art, small, height, 0, "Chaos Ledger and Brothers");
  const size = small ? 295 : 350;
  const max = Math.max(...rows.map(([, count]) => count));
  const graph = rows.map(([name, count], i) => {
    const y = 124 + i*43;
    const color = [c.red, c.faint, c.coral][i%3];
    return text(left, y, name, small ? 20 : 18, "body", 550)
      + text(left + size, y, String(count), small ? 20 : 18, "body", 550, c.ink, "end")
      + `<rect x="${left}" y="${y+9}" width="${size}" height="6" rx="3" fill="${c.rule}"/>
         <rect x="${left}" y="${y+9}" width="${size*count/max}" height="6" rx="3" fill="${color}"/>`;
  }).join("");
  const by = small ? 404 - unused : 56;
  const pw = small ? 300 : 350;
  const ph = pw * .56;
  return page(small ? 8 - Math.round(unused/79) : 5, small ? 79 : 76, `
    ${cloth(0,12)}
    ${heading(left,56,"Chaos Ledger")}
    ${text(left,86,small ? "By primary language" : data.projects.length + " public project" + (data.projects.length === 1 ? "" : "s") + " by primary language",18,"body",550,c.faint)}
    ${graph}
    ${heading(sheet,by,"Two hedgehogs.")}
    <g transform="translate(${sheet} ${by+27}) rotate(1.7 ${pw/2} ${ph/2})">
      <rect x="-7" y="-7" width="${pw+14}" height="${ph+49}" fill="${c.ink}"/>
      <rect width="${pw}" height="${ph}" fill="${c.night}"/>
      ${image(art.brothers,0,0,pw,ph)}
      <rect x="${pw*.36}" y="-18" width="${pw*.28}" height="23" transform="rotate(-5 ${pw/2} 0)" fill="${c.tape}"/>
      ${text(pw/2, ph+31, "One room.", 26, "hand", 700, c.cloth, "middle")}
    </g>
    ${cloth(height-16,16)}`);
}

export function drawClosing({ colors: c, corners, footer }: Artwork) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="452" viewBox="0 0 880 452">
    <title>Shadow in a red orbit</title>
    <defs>${corners}</defs>
    <rect width="880" height="452" fill="${c.cloth}"/>
    <rect x="6" y="6" width="868" height="440" fill="${c.night}" stroke="${c.faint}" stroke-dasharray="5 6"/>
    ${image(footer,14,13,852,426)}
    <use href="#plate"/><use href="#plate" transform="translate(880 0) rotate(90)"/>
    <use href="#plate" transform="translate(880 452) rotate(180)"/><use href="#plate" transform="translate(0 452) rotate(270)"/>
  </svg>`;
}
