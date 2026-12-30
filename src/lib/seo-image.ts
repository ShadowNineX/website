import { getImage } from "astro:assets";
import { editions } from "@/config/editions";

const size = { width: 1200, height: 630 };
const imageOrigin = (requestUrl: URL, site?: URL) =>
  import.meta.env.DEV ? requestUrl.origin : (site?.origin ?? requestUrl.origin);

export const defaultSeoImage = (requestUrl: URL, site?: URL) => ({
  ...size,
  url: new URL("/og/shadow.jpg", imageOrigin(requestUrl, site)).href,
  type: "image/jpeg",
  alt: editions.shadow.caption,
});

interface SeoImageOptions {
  image?: ImageMetadata;
  alt: string;
  requestUrl: URL;
  site?: URL;
}

export async function getSeoImage({ image, alt, requestUrl, site }: SeoImageOptions) {
  if (!image) return defaultSeoImage(requestUrl, site);

  // Astro never enlarges a source. Scale both axes together for older, smaller covers.
  const scale = Math.min(1, image.width / size.width, image.height / size.height);
  const width = Math.round(size.width * scale);
  const height = Math.round(size.height * scale);
  const optimized = await getImage({ src: image, width, height, format: "jpg", fit: "cover" });
  return {
    width,
    height,
    url: new URL(optimized.src, imageOrigin(requestUrl, site)).href,
    type: "image/jpeg",
    alt,
  };
}
