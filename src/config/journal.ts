export const journal = {
  name: "ShadowNine",
  greeting: "Hi, I’m Alex!",
  introduction: "I make developer tools, mod games and build little corners of the web.",
  lastfm: "https://www.last.fm/user/ShadowNineX",
  history: "https://lastfm-recently-played.jeffreyca.workers.dev/svg",
} as const;

// Each offset places the fingertips on the edge of the binding.
export const readers = [
  { id: "shadow", name: "Shadow", offset: 24 },
  { id: "tails", name: "Tails", offset: 17 },
  { id: "rocky", name: "Rocky Rickaby", offset: 21 },
  { id: "snufkin", name: "Snufkin", offset: 22 },
  { id: "yi", name: "Yi", offset: 22 },
  { id: "nine", name: "Nine", offset: 16 },
  { id: "puro", name: "Puro", offset: 16 },
  { id: "bubsy", name: "Bubsy", offset: 19 },
] as const;
