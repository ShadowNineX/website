import { createHash } from "node:crypto";
import sharp from "sharp";
import { githubAvatarUrl } from "@/config/github";

const render = (source: Buffer | string) => sharp(source).resize(64, 64).png().toBuffer();

export async function buildFavicon(request = () =>
  fetch(githubAvatarUrl, { signal: AbortSignal.timeout(5000) }),
) {
  let png: Buffer;
  try {
    const response = await request();
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    png = await render(Buffer.from(await response.arrayBuffer()));
  } catch {
    // A GitHub outage should never replace the tab icon with a broken image.
    png = await render("src/assets/github-avatar.jpg");
  }
  const version = createHash("sha256").update(png).digest("hex").slice(0, 12);
  return { png, href: `/favicon.png?v=${version}` };
}

// Share the download and version between every page and the static PNG endpoint.
let favicon: ReturnType<typeof buildFavicon> | undefined;
export const getFavicon = () => (favicon ??= buildFavicon());
