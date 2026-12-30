import { readdir, stat, unlink } from "node:fs/promises";
import { join } from "node:path";
import type { Artwork } from "./art";
import { publish } from "./publish";

// The existing profile Action runs at 06:23 UTC. Refresh ahead of it, including
// on startup when a cached container image missed the latest publication.
export function latestRefresh(now: Date) {
  const day = new Date(now);
  day.setUTCHours(5, 35, 0, 0);
  if (day > now) day.setUTCDate(day.getUTCDate()-1);
  return day.getTime();
}

const day = 86_400_000;

// Keep two days of local history during cutovers. Older active prints also
// have a verified copy in the profile repository, served through Caddy.
export function retiredPrint(file: string, modified: number, now: number) {
  return /^(?:(?:shadow|ledger)(?:-compact)?|closing)\.[a-f0-9]{20}\.svg$/.test(file)
    && now - modified > 2 * day;
}

async function expirePrints(output: string, now: number) {
  for (const file of await readdir(output)) {
    const path = join(output, file);
    if (retiredPrint(file, (await stat(path)).mtimeMs, now)) await unlink(path);
  }
}

async function serve() {
  const art: Artwork = await Bun.file("profile-art.json").json();
  const output = "dist/github";
  let updated = (await stat(output + "/README.md")).mtimeMs;
  for (;;) {
    const due = latestRefresh(new Date());
    if (updated < due) {
      try {
        await publish(art, output);
        updated = Date.now();
        await expirePrints(output, updated).catch(error => console.warn("Print cleanup failed", error));
      } catch (error) {
        console.error("Profile refresh failed. Retrying in 15 minutes.", error);
        await Bun.sleep(900_000);
        continue;
      }
    }
    await Bun.sleep(Math.max(1000, due + day - Date.now()));
  }
}

if (import.meta.main) await serve();
