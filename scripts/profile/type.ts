// SVG text runs, alt text and the generated HTML all receive plain, single-line data.
export function escape(text: string) {
  return text.replace(/[\u0000-\u001f\u007f\ufffe\uffff]/g, " ").replace(/[&<>"']/g, ch =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
}

export const date = (value: string) => new Date(value).toLocaleDateString("en-GB",
  { day: "numeric", month: "short", timeZone: "UTC" });
export const fullDate = (value: string) => date(value) + " " + new Date(value).getUTCFullYear();

export function projectLabel(language: string, pushed: string) {
  const name = lines(language, 5.2)[0];
  return name ? name + " · " + date(pushed) : date(pushed);
}

// Width in ems, conservatively rounded for the site's Latin type and wider fallback glyphs.
function width(char: string) {
  if (/[ .:,;!'ilI|]/.test(char)) return .28;
  if (/[MW@]|[^\x00-\u02ff]/.test(char)) return 1.05;
  if (/[mw]/.test(char)) return .85;
  return /[A-Z0-9]/.test(char) ? .65 : .51;
}

export function lines(input: string, limit: number, rows = 1): string[] {
  const result: string[] = [];
  let rest = [...input.trim().replace(/\s+/gu, " ")];
  while (rest.length && result.length < rows) {
    let n = 0, gap = 0, size = 0;
    while (n < rest.length && size + width(rest[n]!) <= limit) {
      if (rest[n] === " ") gap = n;
      size += width(rest[n++]!);
    }
    if (n === rest.length) {
      result.push(rest.join(""));
      break;
    }
    const last = result.length + 1 === rows;
    if (last) while (n > 1 && size + 1 > limit) size -= width(rest[--n]!);
    if (gap > n * .6 && gap <= n) n = gap;
    const run = rest.slice(0, Math.max(n,1)).join("").trimEnd();
    result.push(last ? run.replace(/[.,;:]+$/, "") + "…" : run);
    rest = rest.slice(Math.max(n,1));
    if (rest[0] === " ") rest.shift();
  }
  return result;
}
