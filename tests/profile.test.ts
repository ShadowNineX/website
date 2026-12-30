import { rejects } from "node:assert/strict";
import { expect, test } from "bun:test";
import { githubUsername } from "@/config/github";
import { fetchProfile, fetchProjects, lastTrack, summarize } from "../scripts/profile/data";
import { latestRefresh, retiredPrint } from "../scripts/profile/schedule";
import { escape, lines, projectLabel, fullDate } from "../scripts/profile/type";
import { ledgerRows } from "../scripts/profile/spread";
import { palette } from "../scripts/profile/art";
import { readme } from "../scripts/profile/readme";

const repo = (name: string, extra = {}) => ({ name, owner: { login: githubUsername }, private: false,
  fork: false, archived: false, disabled: false, language: "Lua", stargazers_count: 2,
  pushed_at: "2026-04-04T00:00:00Z", ...extra });

test("pagination, exclusion rules, tie ordering and the ledger share one project set", async () => {
  const calls: string[] = [];
  const stats = await fetchProjects(async url => {
    calls.push(url);
    if (calls.length === 1) return Response.json(Array.from({length:100},(_,i) => repo("a"+i)));
    return Response.json([repo("a0"),repo("last", {language: null, pushed_at:"2026-06-01T00:00:00Z"}),
      repo("fork",{fork:true}),repo("old",{archived:true}),repo("hidden",{private:true}),
      repo("unclear",{private:undefined}),repo("other",{owner:{login:"Other"}}),
      repo("disabled",{disabled:true}),repo(githubUsername.toLowerCase()),repo("empty",{pushed_at:null})]);
  });
  expect(calls.length).toBe(2);
  expect(new URL(calls[1]!).searchParams.get("page")).toBe("2");
  expect(stats.projects.slice(0,3).map(p=>p.name)).toEqual(["last","a0","a1"]);
  expect(stats.counts).toEqual([["Lua",100],["Unspecified",1]]);
  expect(stats.stars).toBe(202);
});

test("incomplete GitHub calls fail before rendering", async () => {
  await rejects(fetchProjects(async () => Response.json([])), /No eligible/);
  await rejects(fetchProjects(async () => Response.json({})), /Invalid repository/);
  await rejects(fetchProjects(async () => Response.json([repo("x",{pushed_at:"bad"})])), /metadata/);
  await rejects(fetchProjects(async url => url.endsWith("page=1") ?
    Response.json(Array.from({length:100},(_,i)=>repo("r"+i))) : new Response("",{status:403})), /403/);
});

test("a second build refetches new values, including the user, when Last.fm is offline", async () => {
  let round = 1;
  const request = async (url: string) => {
    if (url.includes("/repos?")) return Response.json([repo("change"+round)]);
    if (url.includes("api.github.com")) return Response.json({login:githubUsername,bio:"hello"+round});
    return new Response("",{status:503});
  };
  const first = await fetchProfile(request);
  round++;
  const second = await fetchProfile(request);
  expect(first.projects[0]?.name).toBe("change1");
  expect(second.projects[0]?.name).toBe("change2");
  expect(second.bio).toBe("hello2");
  expect(second.track).toBeNull();
});

test("Last.fm extracts text only", async () => {
  const track = await lastTrack(async () => new Response('<a href="https://www.last.fm/music/First+Last/_/Two%20%26%20Three">unrelated</a>'));
  expect(track).toEqual({title:"Two & Three",artist:"First Last",url:"https://www.last.fm/music/First+Last/_/Two+%26+Three"});
});

test("the full text stays available outside the picture and all markup is escaped", () => {
  const note = {title:"Bread & Butter",site:"https://example.test",url:"https://example.test/blog/test",date:"2026-08-03",image:""};
  const stats = summarize([{name:"repo", description:"one\n<img src=x> & more", stars:4, language:"C#", pushed:note.date}]);
  const hashes = new Map(["shadow.svg","shadow-compact.svg","ledger.svg","ledger-compact.svg","closing.svg"].map(s=>[s,"123"]));
  const html = readme({...stats, bio:'"><script>', track:null},note,hashes);
  expect(html).toContain("one &lt;img src=x&gt; &amp; more");
  expect(html).toContain("Bread &amp; Butter");
  expect(html).toContain("<summary>Text version (1 project)</summary>");
  expect(html.indexOf("</details>")).toBeLessThan(html.indexOf("<picture>"));
  expect(html).toContain('href="https://example.test/blog/test">Latest note</a>');
  expect(html.indexOf(">repo</a>")).toBeLessThan(html.indexOf("<picture>"));
  expect(html).not.toContain("<script>");
  expect(html.match(/\/github\/123/g)).toHaveLength(5);
  expect(escape('a\u0000<&')).toBe('a &lt;&amp;');
  expect(lines("Verylongproject".repeat(5), 10, 3)).toHaveLength(3);
  expect(lines("Verylongproject".repeat(5), 10, 3)[2]).toEndWith("…");
});

test("cron has a UTC boundary across year rollover", () => {
  expect(latestRefresh(new Date("2027-01-01T05:34:59Z"))).toBe(Date.parse("2026-12-31T05:35Z"));
  expect(latestRefresh(new Date("2027-01-01T05:35:00Z"))).toBe(Date.parse("2027-01-01T05:35Z"));
});

test("the refresh task retains recent prints and ignores all unrelated files", () => {
  const file = "shadow-compact.1234567890abcdef1234.svg";
  const day = 86_400_000;
  expect(retiredPrint(file, day, 3 * day)).toBe(false);
  expect(retiredPrint(file, 0, 3 * day)).toBe(true);
  for (const name of ["README.md","note.json","cover.svg","." + file + ".next"]) {
    expect(retiredPrint(name, 0, 3 * day)).toBe(false);
  }
});

test("missing Shadow colors fail instead of silently publishing a broken SVG", () => {
  expect(() => palette("")).toThrow("Missing Shadow token");
});
test("dates survive long language names and transcript dates include the year", () => {
  for (const language of ["JavaScript", "TypeScript", "Very long language name"]) {
    const label = projectLabel(language,"2025-09-29");
    expect(label).toEndWith("29 Sept");
    if (language.endsWith("Script")) expect(label).toStartWith(language + " · ");
  }
  expect(fullDate("2025-09-29")).toBe("29 Sept 2025");
});

test("unknown language buckets do not count as known languages", () => {
  const first = { name:"sample", description:"", pushed:"2026-03-01", language:"", stars:0 };
  expect(summarize([first]).caption).toBe("1 project");
  expect(summarize([first,{...first,language:"C#"}]).caption).toBe("2 projects across 1 language");
});

test("the sixth ledger row distinguishes unnamed projects from other languages", () => {
  const classified: [string,number][] = ["Astro","C#","JavaScript","Python","Rust"].map(name => [name,2]);
  expect(ledgerRows([...classified,["Unspecified",1]]).at(-1)).toEqual(["Unspecified",1]);
  expect(ledgerRows([...classified,["Go",1],["Unspecified",1]]).at(-1)).toEqual(["Other projects",2]);
  expect(ledgerRows([...classified,["Go",1],["HTML",1]]).at(-1)).toEqual(["Other languages",2]);
});
