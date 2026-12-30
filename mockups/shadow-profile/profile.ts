import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { githubUsername } from "../../src/config/github";
import { spotify } from "../../src/config/spotify";

export const root = resolve(import.meta.dir, "../..");
export const read = (file: string) => readFileSync(resolve(root, file), "utf8");
export const escape = (s: string) => s.replace(/[&<>"']/g, ch =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
export const date = (value: string) => new Date(value).toLocaleDateString("en-GB",
  { day: "numeric", month: "short", timeZone: "UTC" });

// Source the introduction and personal links from the journal, not a second profile.
const capture = (source: string, match: RegExp) => {
  const value = source.match(match)?.[1];
  if (!value) throw new Error("Missing journal field: " + match.source);
  return value;
};
const home = read("src/pages/index.astro");
const explore = read("src/pages/linktree.astro");
export const site = capture(read("astro.config.mjs"), /site: "([^"]+)"/);
export const brand = capture(explore, /const displayName = "([^"]+)"/);
export const hello = capture(home, /<h1>([^<\n]+)/).trim();
export const intro = capture(home, /<p>I go by .*?<\/a>\. (.*?)<\/p>/);
const lastfm = capture(explore, /href: "(https:\/\/www\.last\.fm\/user\/[^"]+)"/);

function latestNote() {
  const notes = readdirSync(resolve(root, "src/content/blog")).filter(name => name.endsWith(".md"))
    .flatMap(file => {
      const front = read("src/content/blog/" + file).split("---")[1] ?? "";
      const field = (name: string) => front.match(new RegExp("^" + name + ": (.+)$", "m"))?.[1]
        .trim().replace(/^"|"$/g, "");
      const cover = field("image");
      const title = field("title");
      const date = field("date");
      if (field("draft") === "true" || !title || !date || !cover?.match(/^\.\/[\w.-]+$/)) return [];
      return [{ title, date, img: "src/content/blog/" + cover.slice(2),
        url: site + "/blog/" + file.slice(0, -3) }];
    }).sort((a,b) => b.date.localeCompare(a.date));
  if (!notes[0]) throw new Error("No published journal print found");
  return notes[0];
}

type User = { login: string; html_url: string; bio: string | null };
type Repo = {
  name: string; private: boolean; fork: boolean; archived: boolean; disabled: boolean;
  language: string | null; description: string | null; html_url: string;
  pushed_at: string; stargazers_count: number;
};

async function github<T>(path: string): Promise<T> {
  const response = await fetch("https://api.github.com/users/" + encodeURIComponent(githubUsername) + path, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": new URL(site).hostname,
      "Cache-Control": "no-cache" }, signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("GitHub returned " + response.status);
  return response.json() as Promise<T>;
}

async function repositories() {
  const result: Repo[] = [];
  for (let page = 1; ; page++) {
    const repos = await github<Repo[]>("/repos?type=owner&sort=pushed&per_page=100&page=" + page);
    result.push(...repos.filter(r => !r.private && !r.fork && !r.archived && !r.disabled
      && r.name.toLowerCase() !== githubUsername.toLowerCase() && r.pushed_at));
    if (repos.length < 100) break;
  }
  if (!result.length) throw new Error("No public projects found");
  return result.sort((a,b) => b.pushed_at.localeCompare(a.pushed_at) || a.name.localeCompare(b.name));
}

async function recentTrack() {
  const url = new URL(capture(read("src/components/ListeningHistory.astro"), /new URL\("([^"]+)"\)/));
  url.search = new URLSearchParams({ user: lastfm.split("/").pop()!, header: "0", stats: "off", profile: "off" }).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { "Cache-Control": "no-cache" } });
  if (!response.ok) return null;
  // Only take the text fields. Never inline markup or scripts from the third-party widget.
  const path = (await response.text()).match(/href="https:\/\/www\.last\.fm\/music\/([^/"]+)\/_\/([^"]+)"/);
  const decode = (s: string) => decodeURIComponent(s.replaceAll("+", " "));
  return path ? { artist: decode(path[1]!), title: decode(path[2]!) } : null;
}

export async function fetchProfile() {
  const [user, projects, track] = await Promise.all([
    github<User>(""), repositories(), recentTrack().catch(() => null),
  ]);
  const languages = new Set(projects.map(p => p.language).filter(Boolean));
  const freq = new Map<string, number>();
  for (const repo of projects) {
    const lang = repo.language || "Unspecified";
    freq.set(lang, (freq.get(lang) ?? 0) + 1);
  }
  const counts = [...freq].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const raw = `https://raw.githubusercontent.com/${user.login}/${user.login}/refs/heads`;
  const footer = raw + "/main/assets/shadow-footer.png";
  const trail = raw + "/output/shadow-snake-dark.svg";
  const stars = projects.reduce((sum, p) => sum + p.stargazers_count, 0);
  return { user, projects, stars, languages, counts, trail, footer, track, note: latestNote(), fetched: new Date().toISOString() };
}
export type Profile = Awaited<ReturnType<typeof fetchProfile>>;

const link = (label: string, url: string) => `<a href="${escape(url)}">${escape(label)}</a>`;
const row = (links: string[]) => '<p align="center">' + links.join(" · ") + "</p>";

// Same document for the local preview and for the generated Markdown.
export function readme(origin: string, data: Profile) {
  const { user, projects, note, track, languages, stars } = data;
  const recent = projects.slice(0, 3);
  const radio = track ? `${track.title} by ${track.artist}` : "Last.fm";
  const alt = `${brand}. ${hello} ${intro} Recent projects: ${recent.map(p => p.name).join(", ")}. Latest note: ${note.title}. Recently played: ${radio}.`;
  return `<a href="${site}/">
  <picture>
    <source media="(max-width: 760px)" srcset="${origin}/github/shadow-compact.svg">
    <img width="100%" src="${origin}/github/shadow.svg" alt="${escape(alt)}">
  </picture>
</a>

${row(recent.map(p => link(p.name, p.html_url)))}

${row([link("Workshop", site), link("Notes", site + "/blog"), link("Explore", site + "/linktree"),
  link("Spotify", spotify.href), link("Last.fm", lastfm)])}

<details>
<summary>All ${projects.length} projects, notes and music</summary>

<p>${escape(hello + " " + intro)} ${escape(user.bio ?? "")}</p>
<p>Latest note — ${link(note.title, note.url)} · ${date(note.date)}<br>
Recently played — ${link(radio, lastfm)}</p>
<h3>${link("Public projects", user.html_url + "?tab=repositories")}</h3>
<p>${stars} stars across ${projects.length} active, original projects. Primary languages include ${escape([...languages].join(", "))}.</p>
<ul>
${projects.map(p => `  <li>${link(p.name, p.html_url)}${p.language ? " · " + escape(p.language) : ""}${p.description ? " — " + escape(p.description) : ""}</li>`).join("\n")}
</ul>
</details>

<picture>
  <source media="(max-width: 760px)" srcset="${origin}/github/ledger-compact.svg">
  <img width="100%" src="${origin}/github/ledger.svg" alt="Chaos Ledger — ${projects.length} projects. ${escape(data.counts.map(([lang, count]) => lang + ' ' + count).join(', '))}. Brothers — ShadowNine and Shadorux.">
</picture>

${row([link("Shadorux on GitHub", "https://github.com/Shadorux"), link("Shadorux.dev", "https://shadorux.dev/")])}

<h2>The trail</h2>

<a href="${user.html_url}?tab=overview"><img width="100%" src="${data.trail}" alt="An animated snake following ${escape(user.login)}’s GitHub contributions"></a>

<a href="${site}/"><img width="100%" src="${origin}/github/closing.svg" alt="Shadow in a red orbit. Back to the workshop."></a>\n`;
}
