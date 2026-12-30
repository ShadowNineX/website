import { themeConfig } from "@/config/themes";

type Theme = keyof typeof themeConfig.themes;
type Edition = {
  title: string;
  caption: string;
  focus?: string;
};

export const editions = {
  tails: { title: "At the workbench", caption: "Tails at work on the Tornado" },
  gta6: { title: "Ocean Drive after dark", caption: "Afterglow on the Miami waterfront", focus: "100% center" },
  shadow: { title: "Night shift", caption: "Shadow the Hedgehog watches red rain from a quiet hangar", focus: "88% 40%" },
  spring: { title: "The windows are open", caption: "The first blossoms on the workshop sill" },
  summer: { title: "Out by the water", caption: "Late sun on the lake jetty" },
  autumn: { title: "The long way home", caption: "Leaves at the workshop door after rain" },
  winter: { title: "Before the sun goes", caption: "A warm workshop window at blue hour" },
  valentine: { title: "A little affection", caption: "A sealed letter and two carnations" },
  "lunar-new-year": { title: "Red lanterns at the door", caption: "Two lanterns light the threshold" },
  easter: { title: "The first warm morning", caption: "Painted eggs and daffodils on the sill" },
  halloween: { title: "After the porch lights come on", caption: "One lit pumpkin on the workshop step" },
  hanukkah: { title: "By candlelight", caption: "A hanukkiah at the window" },
  christmas: { title: "A light in the window", caption: "A candle, a parcel, and frost on the workshop window" },
  "new-year": { title: "The turn of the year", caption: "Fireworks over the harbor at midnight" },
  diwali: { title: "A small flame", caption: "One clay diya on a wet stone step" },
  "eid-al-fitr": { title: "Set a place", caption: "Ma’amoul and tea on the morning table" },
  "eid-al-adha": { title: "In good company", caption: "Parcels ready to share with a neighbor" },
} satisfies Record<Theme, Edition>;

export const editionEntries = Object.entries<Edition>(editions);
