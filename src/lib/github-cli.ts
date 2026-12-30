import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { githubUsername } from "@/config/github";

// Optional for local builds after GitHub's anonymous limit is reached.
// Authentication stays inside gh. Only the public account and its repos are read.
export async function fetchWithCli(url: string, init: RequestInit) {
  const { origin, pathname, search } = new URL(url);
  const user = "/users/" + githubUsername;
  if (origin !== "https://api.github.com" || (pathname !== user && pathname !== user + "/repos")) {
    return fetch(url, init);
  }
  const { stdout } = await promisify(execFile)("gh", [
    "api", "--hostname", "github.com", pathname + search, "-H", "Cache-Control: no-cache",
  ], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024, timeout: 15000, windowsHide: true });
  return new Response(stdout, { headers: { "Content-Type": "application/json" } });
}
