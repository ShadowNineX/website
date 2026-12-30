import type { themeConfig } from "@/config/themes";

type Edition = keyof typeof themeConfig.themes;

// Tiny enamel designs in a local 20 × 20 box. The nib and its hotspot never move.
const motifs = {
  tails: `<path fill="#f49a17" d="M10 19Q-1 18 2 1Q12 7 10 19Z"/>
    <path fill="#ffb629" d="M7 18Q6 10 19 3Q19 22 7 18Z"/>
    <path fill="#fff5da" d="M2 1Q8 5 8 8L5 7L4 10L1 8ZM19 3L18 11L16 9L14 12L13 9L10 10Z"/>`,
  gta6: `<circle cx="10" cy="10" r="9" fill="#ff7791"/>
    <path fill="#ffd367" stroke="none" d="M3 9A7 7 0 0 1 17 9Z"/>
    <path fill="#5cf2ea" d="M2 13H18L15 17H5Z"/>
    <path fill="#421836" d="M6 17Q12 11 12 6Q9 5 6 8Q7 4 11 4Q10 2 7 2Q12 0 13 4Q15 1 19 3L15 5Q19 5 19 9L14 6Q14 12 9 18Z"/>`,
  shadow: `<path fill="#241828" d="M1 4L8 6L15 1L14 6L20 6L18 15L10 20L5 14L0 15L4 10Z"/>
    <path fill="#ed202b" d="M3 10L9 5L16 6L18 11L10 18Z"/>
    <path fill="#850b24" d="M3 10L16 6L9 14L18 11L10 18Z"/>
    <path stroke="#ffb7a3" d="M7 9L10 7L13 7"/>`,
  spring: `<path fill="#88b751" d="M2 18Q3 10 12 9Q13 19 2 18Z"/>
    <path fill="#ff9aba" d="M6 7Q5 0 10 1Q14 1 14 6Q20 4 19 10Q18 13 15 13Q16 20 11 18L8 15Q4 19 2 14L4 11Q-2 9 2 6Z"/>
    <circle cx="10" cy="10" r="3" fill="#ffde75"/>`,
  summer: `<path fill="#56d9dc" d="M2 4Q9 0 16 6Q23 15 13 18L6 19L5 15Q-2 11 2 4Z"/>
    <path fill="#ffda94" d="M5 15Q1 8 6 6Q8 1 13 6Q19 6 17 12Q18 17 7 16Z"/>
    <path fill="none" d="M6 6L8 14M12 5L10 14M17 9L12 15"/>`,
  autumn: `<path fill="#ec7224" d="M2 4L8 6L11 1L13 6L19 3L17 10L20 11L14 14L16 18L7 16L1 19L5 13L1 9L5 9Z"/>
    <path stroke="#743111" fill="none" d="M3 17L15 7M7 14L7 10M10 11L14 11"/>`,
  winter: `<g stroke="#305473" stroke-width="4" fill="none"><path d="M10 2V18M3 6L17 14M3 14L17 6"/></g>
    <g stroke="#d7faff" stroke-width="1.8" fill="none"><path d="M10 2V18M3 6L17 14M3 14L17 6M7 3L10 6L13 3M7 17L10 14L13 17"/></g>
    <circle cx="10" cy="10" r="2.6" fill="#85dbff"/>`,
  "new-year": `<path fill="#ffb649" d="M10 0L12 6L19 3L15 10L20 14L13 14L10 20L7 14L0 15L5 10L1 4L8 6Z"/>
    <path fill="#fff2b0" d="M10 5L12 9L16 10L11 12L9 16L8 12L5 10L9 9Z"/>`,
  "lunar-new-year": `<path fill="#ffc34c" d="M6 2H14V14L12 15L13 20H7L8 15L6 14Z"/>
    <rect fill="#f13b26" x="2" y="4" width="16" height="10" rx="5"/>
    <ellipse fill="#ff8b38" cx="10" cy="9" rx="3.5" ry="5"/>
    <path stroke="#fff799" d="M9 6L9 9"/>`,
  valentine: `<path fill="#eb486b" d="M10 19Q1 13 1 7Q2 -1 10 5Q18 -1 19 7Q19 13 10 19Z"/>
    <path d="M4 8Q4 5 7 6" fill="none" stroke="#ffe1ce" stroke-width="2"/>`,
  easter: `<path fill="#d4b0ff" d="M10 1C4 1 -3 19 10 19S16 1 10 1Z"/>
    <path fill="#ffde65" d="M3 9L7 11L10 8L14 11L17 9V13L14 15L10 12L6 15L3 13Z"/>
    <circle cx="10" cy="5" r="1.3" fill="#fff8d6" stroke="none"/>`,
  halloween: `<path fill="#73ad69" d="M8 6L10 1H14L12 6Z"/>
    <path fill="#fa8119" d="M10 5C-3 0 -2 21 10 18C22 21 23 0 10 5Z"/>
    <path fill="#4a2020" d="M4 8L8 11L4 11ZM16 8L12 11H16ZM5 13L9 15L11 13L15 13Q11 19 5 13Z"/>`,
  hanukkah: `<path fill="#69aff7" d="M8 0H12V5L18 7L16 14L10 20L3 14L2 7L8 5Z"/>
    <path fill="#ffe17f" d="M3 7L10 5L18 7L11 9ZM11 9L18 7L16 14L10 20Z"/>
    <path stroke="#fff" d="M5 10L6 13"/>`,
  christmas: `<path fill="#33905d" d="M10 11L2 9L4 6L1 1L7 3L10 1L12 9Q17 4 19 5L18 10L20 13L11 15Z"/>
    <g fill="#f34438"><circle cx="6" cy="13" r="3.6"/><circle cx="12" cy="12" r="3.6"/><circle cx="10" cy="17" r="3"/></g>
    <path stroke="#ffefdb" d="M5 12H6M11 11H12"/>`,
  diwali: `<path fill="#ffaf25" d="M10 13Q2 10 11 0Q18 11 10 13Z"/>
    <path stroke="#fff8aa" stroke-width="2" d="M10 10V7"/>
    <path fill="#ee5840" d="M1 11Q10 14 19 11Q16 20 10 19Q4 19 1 11Z"/>
    <path stroke="#ffe969" d="M5 14Q10 17 15 14" fill="none"/>`,
  "eid-al-fitr": `<path fill="#ffcd55" d="M13 1A9 9 0 1 0 19 14Q10 16 9 8Q9 4 13 1Z"/>
    <path fill="#61ded2" d="M15 3L17 7L20 8L16 10L15 13L13 9L10 8L14 7Z"/>`,
  "eid-al-adha": `<path fill="#5e9ada" d="M2 6H18V18H2Z"/>
    <path fill="#ffc454" d="M1 5H8Q1 0 7 1L10 4Q15 -2 16 3L13 5H19V9H12V18H8V9H1Z"/>`,
} satisfies Record<Edition, string>;

export const cursorEditions = Object.keys(motifs) as Edition[];
export const cursorFrames = ["0", "1", "2", "3", "4", "5", "link", "text"] as const;
export type CursorFrame = typeof cursorFrames[number];

const nib = `<path fill="#f0aa3c" d="M2 2L14 5L18 11L11 18L5 14Z"/>
  <path fill="#fff3b7" stroke="none" d="M3 3L13 6L15 10L10 10Z"/>
  <path d="M2 2L9 9M9 16L16 9" stroke-width="1.5"/>
  <circle cx="9" cy="9" r="1.8" fill="#402718" stroke="none"/>`;
const hand = `<path fill="#fff7df" d="M12 23L3 16Q1 12 5 12L9 14L6 5Q6 1 10 3L13 10Q14 6 17 9Q20 7 21 10Q27 9 23 18L19 23Z"/>
  <path d="M13 10L14 13M17 9L18 12M21 10L21 12" fill="none" stroke-width="1.2"/>`;

// Only the enamel turns. A glint crosses it as the pen catches the light.
export function cursorSvg(edition: Edition, frame: CursorFrame) {
  const phase = frame === "link" || frame === "text" ? 0 : Number(frame);
  const tilt = [-7, -4, 0, 5, 9, 11][phase];
  const glint = [0, 0, 1.6, 3.4, 2.2, 0][phase];
  const mount = frame === "text" ? "translate(16 15) scale(.67)" :
    frame === "link" ? "translate(13 14) scale(.8)" : "translate(11 11) scale(.93)";
  const tool = frame === "link" ? hand : frame === "text"
    ? '<path stroke="#fff9dc" stroke-width="4.6" d="M9 5H17M13 5V27M9 27H17"/><path d="M9 5H17M13 5V27M9 27H17"/>'
    : nib;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 32 32">
    <g stroke="#321c1b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      ${tool}
      <g transform="${mount} rotate(${tilt} 10 10)" stroke-width="1.55">${motifs[edition]}</g>
      ${glint ? `<path transform="translate(${14 + phase * 2} 14) scale(${glint})" fill="#fffbe0" stroke="none" d="M0 -1.5L.32 -.32L1.3 0L.32 .32L0 1.5L-.32 .32L-1.3 0L-.32 -.32Z"/>` : ""}
    </g>
  </svg>`;
}
