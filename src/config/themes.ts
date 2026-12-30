import { lunarNewYearStart } from "@/config/lunar-new-year";

type ThemeGroup = "Year-round" | "Seasons" | "Holidays";

export type ThemeConfig = {
  defaultTheme: "auto";
  fallbackTheme: string;
  storageKey: string;
  calendarDates: {
    lunarNewYearStart: Readonly<Partial<Record<number, number>>>;
    diwali: Readonly<Partial<Record<number, number>>>;
  };
  themes: Record<string, { label: string; color: string; group: ThemeGroup }>;
};

export const themeConfig = {
  defaultTheme: "auto",
  fallbackTheme: "winter",
  storageKey: "shadownine-theme",
  calendarDates: {
    lunarNewYearStart,
    // Lakshmi Puja in New Delhi, not a local holiday or a universal observance date.
    // MMDD from the verifiable 2026–2031 calendar. Extend from the same source:
    // https://www.drikpanchang.com/festivals/lakshmipuja/festivals-lakshmipuja-timings.html?geoname-id=1261481&year=2027
    diwali: { 2026: 1108, 2027: 1029, 2028: 1017, 2029: 1105, 2030: 1026, 2031: 1114 },
  },
  themes: {
    tails: { label: "Tails", color: "#171936", group: "Year-round" },
    gta6: { label: "GTA6", color: "#24112e", group: "Year-round" },
    shadow: { label: "Shadow", color: "#10090b", group: "Year-round" },
    spring: { label: "Spring", color: "#183129", group: "Seasons" },
    summer: { label: "Summer", color: "#172f39", group: "Seasons" },
    autumn: { label: "Autumn", color: "#30221d", group: "Seasons" },
    winter: { label: "Winter", color: "#16283a", group: "Seasons" },
    "new-year": { label: "New Year", color: "#222137", group: "Holidays" },
    "lunar-new-year": { label: "Lunar New Year", color: "#411d25", group: "Holidays" },
    valentine: { label: "Valentine’s Day", color: "#391f31", group: "Holidays" },
    easter: { label: "Easter", color: "#253126", group: "Holidays" },
    "eid-al-fitr": { label: "Eid al-Fitr", color: "#153534", group: "Holidays" },
    "eid-al-adha": { label: "Eid al-Adha", color: "#203247", group: "Holidays" },
    diwali: { label: "Diwali", color: "#36213f", group: "Holidays" },
    halloween: { label: "Halloween", color: "#281c33", group: "Holidays" },
    hanukkah: { label: "Hanukkah", color: "#192b47", group: "Holidays" },
    christmas: { label: "Christmas", color: "#102720", group: "Holidays" },
  },
} as const satisfies ThemeConfig;
