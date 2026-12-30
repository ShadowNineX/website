import type { APIRoute } from "astro";
import sharp from "sharp";

// Share the landscape plate, without the site's canvas or any client scripts.
export const GET: APIRoute = async () => {
  const image = await sharp("public/editions/shadow.webp")
    .resize(1200, 630, { fit: "cover" })
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/jpeg" } });
};
