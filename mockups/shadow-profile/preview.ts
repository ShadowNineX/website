import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { escape, fetchProfile, readme, site } from "./profile";
import { render } from "./journal";

const origin = "http://127.0.0.1:4396";

async function build() {
  const profile = await fetchProfile();
  const images = await render(profile);
  console.log(profile.fetched, profile.user.login, profile.projects.length, "projects,",
    profile.languages.size, "languages,", profile.track ? "Last.fm fetched" : "Last.fm unavailable");
  return { profile, images, markdown: readme(site, profile) };
}

function preview({ profile }: Awaited<ReturnType<typeof build>>) {
  const stamp = new Date(profile.fetched).toLocaleTimeString("en-GB", { timeZone: "UTC" });
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(profile.user.login)} / README.md — Local preview</title>
<link rel="icon" href="data:,">
<style>
*{box-sizing:border-box}
body{margin:0;background:#0d1117;color:#f0f6fc;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
main{width:min(920px,100% - 32px);border:1px solid #3d444d;border-radius:6px;margin:26px auto 60px;padding:24px}
header,form{display:flex;align-items:center;gap:12px}
header{margin-bottom:20px;justify-content:space-between;font:12px/1.6 Consolas,monospace}
form{font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#b1bac4}
a{color:#58a6ff;text-underline-offset:.2em}
header a{color:inherit;text-decoration:none}
header a:hover{text-decoration:underline}
img,picture{display:block;width:100%;height:auto}
button{color:inherit;background:#212830;border:1px solid #3d444d;border-radius:6px;cursor:pointer;font:inherit;font-weight:600;min-height:32px;padding:4px 11px}
button:hover{background:#2a313c;color:white}
p{margin:16px 0}
summary{cursor:pointer}
li{margin:6px 0}
details{overflow-wrap:anywhere;margin-bottom:24px}
h2{font-size:1.38rem;margin:20px 0 0}
article>a:last-child{display:block;margin-top:12px}
:focus-visible{outline:2px solid #4493f8;outline-offset:3px}
@media(max-width:760px){
main{margin:0 auto 30px;border:0;width:min(100%,520px);padding:16px}
header{flex-wrap:wrap;gap:8px;margin-bottom:10px}
header a,button,summary{min-height:44px;line-height:44px}
button{padding:0 10px}
form{flex:1;justify-content:space-between;white-space:nowrap;gap:6px}
header span{display:none}
}
@media(max-width:420px){header{font-size:12px;gap:0}form{flex-basis:100%}}
</style></head>
<body><main>
<header>
<a href="/README.md" title="View generated Markdown"><span>${escape(profile.user.login)} / </span><b>README.md</b></a>
<form action="/rebuild" method="post"><output>Fetched at ${stamp} UTC</output>
<button type="submit">Rebuild from GitHub</button></form>
</header>
<article>${readme("",profile)}</article>
</main></body></html>`;
}

let current = await build();
if (Bun.argv.includes("--build")) {
  const out = resolve(import.meta.dir, ".100x/export");
  await mkdir(resolve(out,"github"), { recursive: true });
  await Promise.all([
    ...[...current.images].map(([file, image]) => writeFile(resolve(out, "github", file), image)),
    writeFile(resolve(out, "README.md"), current.markdown),
    writeFile(resolve(out, "index.html"), preview(current)
      .replaceAll('="/github/', '="./github/').replace('="/README.md"', '="./README.md"')
      .replace(/<button[^>]*>.*?<\/button>/, "")),
  ]);
  console.log("Generated local preview and proposed profile files in", out);
} else {
  let pending: ReturnType<typeof build> | undefined;
  const server = Bun.serve({
    hostname: "127.0.0.1", port: Number(new URL(origin).port),
    async fetch(request) {
      const path = new URL(request.url).pathname;
      if (request.method === "POST" && path === "/rebuild" && request.headers.get("origin") === origin) {
        try {
          pending ??= build();
          current = await pending;
          return Response.redirect(origin + "/", 303);
        } catch {
          return new Response("Refresh failed. The previous preview is still available. Go back and retry.", {status:503});
        } finally { pending = undefined; }
      }
      const result = (body: string, mime: string) => new Response(body, {
        headers:{ "Content-Type": mime + "; charset=utf-8", "Cache-Control":"no-store" }
      });
      if (path === "/") return result(preview(current), "text/html");
      if (path === "/README.md") return result(readme(origin, current.profile), "text/plain");
      const art = path.startsWith("/github/") && current.images.get(path.slice("/github/".length));
      if (art) return result(art, "image/svg+xml");
      return new Response("Missing page", { status: 404 });
    }
  });
  console.log("Local README mockup at", server.url.href);
}
