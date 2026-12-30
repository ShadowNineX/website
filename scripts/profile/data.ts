import { githubProfileUrl, githubUsername } from "@/config/github";
import { journal } from "@/config/journal";

export type Project = {
  name: string;
  description: string;
  language: string;
  pushed: string;
  stars: number;
};

export type Track = { title: string; artist: string; url: string };

export function summarize(projects: Project[]) {
  if (!projects.length) throw new Error("No eligible public repositories");
  const groups = new Map<string, number>();
  for (const project of projects) {
    const key = project.language || "Unspecified";
    groups.set(key, (groups.get(key) ?? 0) + 1);
  }
  const known = groups.size - Number(groups.has("Unspecified"));
  const total = projects.length + (projects.length === 1 ? " project" : " projects");
  return {
    caption: known ? total + " across " + known + (known === 1 ? " language" : " languages") : total,
    projects: [...projects].sort((a,b) => Date.parse(b.pushed) - Date.parse(a.pushed) || a.name.localeCompare(b.name)),
    counts: [...groups].sort(([a,x],[b,y]) => y - x || a.localeCompare(b)),
    stars: projects.reduce((total, repo) => total + repo.stars, 0),
  };
}

export type Profile = ReturnType<typeof summarize> & { bio: string; track: Track | null };
export const repositoryUrl = (name: string) => githubProfileUrl + "/" + encodeURIComponent(name);
export const profileAssets = `https://raw.githubusercontent.com/${githubUsername}/${githubUsername}/refs/heads`;

export type Request = (url: string, init: RequestInit) => Promise<Response>;

const text = (value: unknown) => typeof value === "string" ? value.replace(/\s+/gu, " ").trim() : "";

async function github(path: string, request: Request) {
  const response = await request(`https://api.github.com/users/${githubUsername}${path}`, {
    headers: {
      "Accept": "application/vnd.github+json",
      "User-Agent": githubUsername + "-journal",
      "Cache-Control": "no-cache",
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("GitHub returned " + response.status);
  return response.json();
}

export async function fetchProjects(request: Request) {
  const projects = new Map<string, Project>();
  for (let page = 1; page <= 100; page++) {
    const rows = await github("/repos?type=owner&sort=pushed&per_page=100&page=" + page, request);
    if (!Array.isArray(rows)) throw new Error("Invalid repository list");
    for (const repo of rows) {
      if (repo?.private !== false || repo.fork !== false || repo.archived !== false || repo.disabled !== false ||
          repo.owner?.login?.toLowerCase() !== githubUsername.toLowerCase()) continue;
      const name = text(repo.name);
      if (name.toLowerCase() === githubUsername.toLowerCase() || !repo.pushed_at) continue;
      if (!/^[\w.-]+$/.test(name) || !Number.isFinite(Date.parse(repo.pushed_at)) ||
          !Number.isSafeInteger(repo.stargazers_count) || repo.stargazers_count < 0) {
        throw new Error("Invalid GitHub project metadata");
      }
      projects.set(name, { name, description: text(repo.description), language: text(repo.language),
        stars: repo.stargazers_count, pushed: repo.pushed_at });
    }
    if (rows.length < 100) return summarize([...projects.values()]);
  }
  throw new Error("Incomplete GitHub pagination");
}

// Only read the public track link. Third-party SVG markup never enters the journal.
export async function lastTrack(request: Request): Promise<Track | null> {
  const url = new URL(journal.history);
  url.search = new URLSearchParams({
    user: new URL(journal.lastfm).pathname.split("/").pop()!,
    header: "0", stats: "off", profile: "off",
  }).toString();
  const response = await request(url.href, { signal: AbortSignal.timeout(8000), headers: { "Cache-Control": "no-cache" } });
  if (!response.ok) return null;
  const path = (await response.text()).match(/href="https:\/\/www\.last\.fm\/music\/([^/"]+)\/_\/([^"]+)"/);
  const decode = (part: string) => text(decodeURIComponent(part.replaceAll("+", " ")));
  if (!path) return null;
  const artist = decode(path[1]!);
  const title = decode(path[2]!);
  if (!artist || !title) return null;
  const segment = (name: string) => encodeURIComponent(name).replaceAll("%20", "+");
  return { artist, title, url: "https://www.last.fm/music/" + segment(artist) + "/_/" + segment(title) };
}

export async function fetchProfile(request: Request = fetch): Promise<Profile> {
  const [user, stats, track] = await Promise.all([
    github("", request), fetchProjects(request), lastTrack(request).catch(() => null),
  ]);
  if (user?.login?.toLowerCase() !== githubUsername.toLowerCase()) throw new Error("GitHub identity mismatch");
  return { ...stats, bio: text(user.bio), track };
}
