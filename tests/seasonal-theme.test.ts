/// <reference types="bun" />
import { expect, test } from "bun:test";
import { themeConfig } from "../src/config/themes";
import { getSeasonalTheme } from "../src/scripts/seasonal-theme";

const themeOn = (y: number, m: number, d: number) =>
  getSeasonalTheme(new Date(y, m - 1, d, 12), themeConfig.calendarDates);

test("four northern meteorological seasons have deterministic civil-date boundaries", () => {
  for (const [month, day, id] of [
    [2, 28, "winter"], [3, 1, "spring"], [5, 31, "spring"], [6, 1, "summer"],
    [8, 31, "summer"], [9, 1, "autumn"], [11, 30, "autumn"],
  ] as const) {
    expect(themeOn(2027, month, day)).toBe(id);
  }
  expect(themeOn(2026, 12, 27)).toBe("winter");
  expect(themeOn(2028, 2, 29)).toBe("winter");
});

test("New Year spans December 31 and January 1; Valentine’s Day is February 14 only", () => {
  expect(themeOn(2026, 12, 30)).toBe("winter");
  expect(themeOn(2026, 12, 31)).toBe("new-year");
  expect(themeOn(2027, 1, 1)).toBe("new-year");
  expect(themeOn(2027, 1, 2)).toBe("winter");
  expect(themeOn(2027, 2, 13)).toBe("winter");
  expect(themeOn(2027, 2, 14)).toBe("valentine");
  expect(themeOn(2027, 2, 15)).toBe("winter");
});

test("Halloween is October 25–31 and Christmas is December 1–26", () => {
  expect(themeOn(2027, 10, 24)).toBe("autumn");
  expect(themeOn(2027, 10, 25)).toBe("halloween");
  expect(themeOn(2027, 10, 31)).toBe("halloween");
  expect(themeOn(2027, 11, 1)).toBe("autumn");
  expect(themeOn(2027, 12, 1)).toBe("christmas");
  expect(themeOn(2026, 12, 26)).toBe("christmas");
  expect(themeOn(2026, 12, 27)).toBe("winter");
});

test("Lunar New Year uses published civil dates and lasts three days", () => {
  expect(themeOn(2027, 2, 5)).toBe("winter");
  expect(themeOn(2027, 2, 6)).toBe("lunar-new-year");
  expect(themeOn(2027, 2, 8)).toBe("lunar-new-year");
  expect(themeOn(2027, 2, 9)).toBe("winter");
  expect(themeOn(2029, 2, 13)).toBe("lunar-new-year");
  expect(themeOn(2029, 2, 14)).toBe("valentine");
  expect(themeOn(2029, 2, 15)).toBe("lunar-new-year");
  expect(themeOn(2033, 1, 31)).toBe("lunar-new-year");
  expect(themeOn(2033, 2, 2)).toBe("lunar-new-year");
});

test("Gregorian Easter moves by year and runs Good Friday through Easter Monday", () => {
  expect(themeOn(2026, 4, 2)).toBe("spring");
  for (const day of [3, 4, 5, 6]) expect(themeOn(2026, 4, day)).toBe("easter");
  expect(themeOn(2026, 4, 7)).toBe("spring");
  for (const day of [26, 27, 28, 29]) expect(themeOn(2027, 3, day)).toBe("easter");
});

test("Hanukkah overrides Christmas for eight Hebrew civil dates", () => {
  expect(themeOn(2026, 12, 4)).toBe("christmas");
  for (let d = 5; d <= 12; d++) expect(themeOn(2026, 12, d)).toBe("hanukkah");
  expect(themeOn(2026, 12, 13)).toBe("christmas");
});

test("Eid themes use explicit Umm al-Qura windows", () => {
  expect(themeOn(2026, 3, 19)).toBe("spring");
  for (const d of [20, 21, 22]) expect(themeOn(2026, 3, d)).toBe("eid-al-fitr");
  expect(themeOn(2026, 3, 23)).toBe("spring");
  expect(themeOn(2026, 5, 26)).toBe("spring");
  for (const d of [27, 28, 29, 30]) expect(themeOn(2026, 5, d)).toBe("eid-al-adha");
  expect(themeOn(2026, 5, 31)).toBe("spring");
});

test("Diwali follows the published New Delhi date and can interrupt Halloween’s lead-in", () => {
  expect(themeOn(2026, 11, 8)).toBe("diwali");
  expect(themeOn(2027, 10, 28)).toBe("halloween");
  expect(themeOn(2027, 10, 29)).toBe("diwali");
  expect(themeOn(2027, 10, 30)).toBe("halloween");
  expect(themeOn(2027, 10, 31)).toBe("halloween");
  expect(themeOn(2031, 11, 14)).toBe("diwali");
});


test("narrow fixed Christmas and New Year dates survive a Hanukkah overlap", () => {
  expect(themeOn(2027, 12, 24)).toBe("christmas");
  expect(themeOn(2027, 12, 25)).toBe("christmas");
  expect(themeOn(2027, 12, 26)).toBe("hanukkah");
  expect(themeOn(2027, 12, 31)).toBe("new-year");
  expect(themeOn(2028, 1, 1)).toBe("new-year");
});

test("Diwali at the edge of its date table falls back outside recorded dates", () => {
  expect(themeOn(2031, 11, 14)).toBe("diwali");
  expect(themeOn(2032, 11, 14)).toBe("autumn");
});

test("November anniversaries repeat every year and occupy one date each", () => {
  for (const year of [2026, 2027, 2031]) {
    expect(themeOn(year, 11, 18)).toBe("autumn");
    expect(themeOn(year, 11, 19)).toBe("gta6");
    expect(themeOn(year, 11, 20)).toBe("autumn");
    expect(themeOn(year, 11, 21)).toBe("tails");
    expect(themeOn(year, 11, 22)).toBe("autumn");
  }
});

test("site anniversaries take precedence when a different holiday falls on the same date", () => {
  const overlap = { ...themeConfig.calendarDates, diwali: { 2027: 1119, 2028: 1121 } };
  expect(getSeasonalTheme(new Date(2027, 10, 19, 12), overlap)).toBe("gta6");
  expect(getSeasonalTheme(new Date(2028, 10, 21, 12), overlap)).toBe("tails");
});
