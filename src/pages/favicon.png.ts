import type { APIRoute } from "astro";
import { getFavicon } from "@/lib/favicon";

export const GET: APIRoute = async () => {
  const { png } = await getFavicon();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
