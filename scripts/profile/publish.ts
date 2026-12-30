import { createHash } from "node:crypto";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Artwork } from "./art";
import { fetchProfile, type Profile, type Request } from "./data";
import { drawWorkshop } from "./workshop";
import { drawLedger, drawClosing } from "./spread";
import { readme } from "./readme";

export const digest = (value: string) => createHash("sha256").update(value).digest("hex").slice(0,20);

export function render(art: Artwork, profile: Profile) {
  const files = new Map([
    ["shadow.svg", drawWorkshop(art, profile, false)],
    ["shadow-compact.svg", drawWorkshop(art, profile, true)],
    ["ledger.svg", drawLedger(art, profile, false)],
    ["ledger-compact.svg", drawLedger(art, profile, true)],
    ["closing.svg", drawClosing(art)],
  ]);
  const names = new Map([...files].map(([file, image]) => [file, file.replace(".svg", "." + digest(image) + ".svg")]));
  const prints = new Map([...files].map(([file, image]) => [names.get(file)!, image]));
  prints.set("README.md", readme(profile, art.note, names));
  return prints;
}

export async function publish(art: Artwork, output: string, request?: Request) {
  const profile = await fetchProfile(request);
  const files = render(art, profile);
  await mkdir(output, { recursive: true });
  // Print names are immutable. Rename the README last to switch snapshots atomically.
  for (const [file, body] of files) await writeFile(join(output, "." + file + ".next"), body);
  for (const file of files.keys()) await rename(join(output, "." + file + ".next"), join(output, file));
  console.log("Published GitHub journal:", profile.projects.length, "projects,", profile.counts.length,
    "language groups,", profile.track ? "Last.fm updated" : "Last.fm offline");
}
