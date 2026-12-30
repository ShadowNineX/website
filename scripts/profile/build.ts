import { prepareArt } from "./art";
import { publish } from "./publish";

const art = await prepareArt();
await Bun.write(".astro/profile-art.json", JSON.stringify(art));
const request = process.env.JOURNAL_USE_GH === "1" ? (await import("@/lib/github-cli")).fetchWithCli : fetch;
await publish(art, "dist/github", request);
