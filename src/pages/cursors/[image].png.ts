import type { APIContext, APIRoute, GetStaticPaths } from "astro";
import sharp from "sharp";
import { cursorEditions, cursorFrames, cursorSvg } from "@/lib/cursor-art";

export const getStaticPaths = (() =>
  cursorEditions.flatMap(edition => cursorFrames.map(frame => ({
    params: { image: `${edition}-${frame}` },
    props: { edition, frame },
  })))
) satisfies GetStaticPaths;

// Downsample the original paths once at build time. Browsers receive ordinary
// transparent 32px cursor bitmaps, with no SVG renderer on the pointer path.
export const GET = (async ({ props: { edition, frame } }: Pick<APIContext, "props">) => {
  const png = await sharp(Buffer.from(cursorSvg(edition, frame)))
    .resize(32, 32).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}) satisfies APIRoute;
