import { getImage } from "astro:assets";
import { getCollection } from "astro:content";
import type { APIRoute } from "astro";

// Use the same published collection as Home, including MDX and nested slugs.
export const GET: APIRoute = async ({ site }) => {
  const [post] = (await getCollection("blog", ({ data }) => !data.draft && !!data.image))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  if (!post?.data.image || !site) throw new Error("Missing journal print or site URL");
  const image = await getImage({
    src: post.data.image, width: 740, height: 330, format: "webp", fit: "cover", position: "top", quality: 84,
  });
  return Response.json({
    title: post.data.title, date: post.data.date.toISOString(), image: image.src,
    url: new URL("/blog/" + post.id, site).href, site: site.origin,
  });
};
