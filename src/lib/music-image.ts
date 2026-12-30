const colors = {
  spotify: { background: "--record", bar: "--solar" },
  lastfm: { text: "--ink", artist: "--pen", meta: "--faded", accent: "--pen", loved: "--rubric" },
} as const;

/** Keep the provider's layout and cover art. Only send supported six-digit colors. */
export function musicImage(
  src: string,
  service: keyof typeof colors,
  style: Pick<CSSStyleDeclaration, "getPropertyValue">,
  width?: number,
) {
  const url = new URL(src);
  if (service === "lastfm" && width) url.searchParams.set("width", String(width));
  for (const [field, token] of Object.entries(colors[service])) {
    const color = style.getPropertyValue(token).trim();
    if (/^#[\da-f]{6}$/i.test(color)) url.searchParams.set(field + "_color", color.slice(1));
  }
  return url.href;
}
