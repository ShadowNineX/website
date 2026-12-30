import { journal } from "@/config/journal";
import { editions } from "@/config/editions";
import type { Artwork } from "./art";
import type { Profile } from "./data";
import { frame, image } from "./spread";
import { date, lines, projectLabel } from "./type";

export function drawWorkshop(art: Artwork, profile: Profile, small: boolean) {
  const latest = profile.projects.slice(0,3);
  const unused = small ? (3 - latest.length) * 110 : 0;
  const height = small ? 1146 - unused : 860;
  const hinge = small ? 211 : 308;
  const title = journal.name + " · " + editions.shadow.title;
  const { c, w, left, right, sheet, text, heading, rule, cloth, page } = frame(art, small, height, hinge, title);
  const paragraph = (x: number, y: number, copy: string[], size: number, color: string) =>
    copy.map((line,i) => text(x, y+i*(size+4), line, size, "body", 450, color)).join("");

  const greeting = small
    ? text(19,122,journal.name,41,"name",400) + text(24,155,journal.greeting,25,"hand",700,c.red)
      + paragraph(left,255,lines(journal.introduction,16.4,3),18,c.ink)
    : text(41,126,journal.name,81,"name",400) + text(50,180,journal.greeting,36,"hand",700,c.red)
      + paragraph(50,216,lines(journal.introduction,17.55,3),20,c.ink);

  const bench = small ? 332 : 365;
  const entries = latest.map((repo, i) => {
    const y = bench + (small ? 39 : 46) + i * (small ? 110 : 113);
    const label = projectLabel(repo.language, repo.pushed);
    const size = small ? 20 : 18;
    const copy = lines(repo.description, (right-left-7)/size, small ? 2 : 3);
    const nameSize = small ? 24 : 23;
    const name = lines(repo.name,small?12:7.8,copy.length ? 1 : small ? 2 : 3);
    if (small) {
      return name.map((line,n) => text(left, y+n*26, line, nameSize, "project", 720)).join("")
        + text(left,y+23+(name.length-1)*26,label,19,"body",530,c.red)
        + paragraph(left,y+47,copy,size,c.faint)
        + (i+1 < latest.length ? rule(left,y+84,right-left) : "");
    }
    return name.map((line,n) => text(left, y+n*(nameSize+3), line, nameSize, "project", 720)).join("")
      + text(right, y, label, 17, "body", 530, c.faint, "end")
      + paragraph(left, y+24, copy, size, c.faint)
      + (i+1 < latest.length ? rule(left, y+(copy.length===3 ? 79 : 68), right-left) : "");
  }).join("");

  const y = small ? 760 - unused : 403;
  const pw = small ? 298 : 342;
  const ph = small ? 130 : 148;
  const radioY = y + ph + (small ? 87 : 100);
  const trackX = sheet + (small ? 104 : 127);
  const song = profile.track || {title:"Last.fm",artist:"History unavailable"};
  const row = small ? 331 : 539;
  const step = row/art.friends.length;
  const portraits = art.friends.map((item, index) =>
    image(item.data, (w-row)/2 + step*(index-.06), height-27-step*(1.12-item.offset/100),
      step*1.12, step*1.12, "xMidYMax meet")).join("");

  return page(small ? 11 - Math.round(unused/84) : 6, small ? 84 : 72, `
    <g clip-path="url(#print)">
      <rect width="${w}" height="${hinge}" fill="${c.night}"/>
      ${image(art.plate,small?0:145,small?-9:-41,small?360:735,small?240:490)}
      <rect width="${w}" height="${hinge}" fill="url(#shade)"/>
    </g>
    ${greeting}${cloth(hinge,12)}
    ${heading(left,bench,"On my bench")}${entries}
    ${text(left,small?687-unused:750,profile.caption,small?20:23,"hand",650,c.red)}
    ${heading(sheet,small?736-unused:365,"Latest note")}
    <g transform="translate(${sheet+2} ${y}) rotate(-1.6 ${pw/2} ${ph/2})">
      <rect x="2" y="5" width="${pw}" height="${ph+40}" opacity=".34" filter="url(#drop)"/>
      <rect width="${pw}" height="${ph+40}" fill="${c.ink}"/>
      ${image(art.cover,7,7,pw-14,ph,"xMidYMid slice")}
      <rect x="${pw/2-45}" y="-10" width="90" height="22" fill="${c.tape}" transform="rotate(4 ${pw/2} 0)"/>
      ${text(12,ph+30,lines(art.note.title,small?10.1:11.6)[0]!,small?18:20,"project",700,c.stock)}
      ${text(pw-13,ph+30,date(art.note.date),19,"hand",700,c.cloth,"end")}
    </g>
    ${heading(sheet,radioY,"On the radio")}
    ${image(art.cassette,sheet-9,radioY+9,small?111:132,small?77:87)}
    ${text(trackX,radioY+36,lines(song.title,8.7)[0]!,small?19:21,"project",720)}
    ${text(trackX,radioY+61,lines(song.artist,10)[0]!,small?17:18,"body",470,c.faint)}
    ${portraits}${cloth(height-30,30)}
    ${text(w/2,height-5,new URL(art.note.site).hostname,15,"body",620,c.ink,"middle")}`);
}
