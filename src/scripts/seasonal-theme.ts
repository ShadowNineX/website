import type { ThemeConfig } from "@/config/themes";

/** Uses the visitor's civil date, not the build server's clock or a geolocation lookup.
 *  Inlined into the early theme bootstrap, so keep runtime helpers inside this function.
 */
export function getSeasonalTheme(
  date: Date,
  dates: ThemeConfig["calendarDates"],
): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  // Compare civil dates as UTC day numbers so DST doesn't change window lengths.
  const dayNumber = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / 86_400_000;
  const today = dayNumber(year, month, day);

  const isEasterWindow = () => {
    if (month !== 3 && month !== 4) return false;
    // Gregorian computus (Meeus/Jones/Butcher).
    const floor = Math.floor;
    const a = year % 19;
    const b = floor(year / 100);
    const c = year % 100;
    const h = (19 * a + b - floor(b / 4) - floor((b - floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * floor(c / 4) - h - c % 4) % 7;
    const n = h + l - 7 * floor((a + 11 * h + 22 * l) / 451) + 114;
    const easter = dayNumber(year, floor(n / 31), n % 31 + 1);
    return today >= easter - 2 && today <= easter + 1;
  };

  const isLunarNewYearWindow = () => {
    // Official HKO dates remove a known ICU discrepancy for February 6, 2027.
    // Outside the included date range, let the ordinary seasonal theme apply.
    const start = dates.lunarNewYearStart[year];
    if (month > 2 || !start) return false;
    const first = dayNumber(year, Math.floor(start / 100), start % 100);
    return today >= first && today < first + 3;
  };

  const calendar = (id: string, monthFormat: "long" | "numeric") => {
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        calendar: id,
        numberingSystem: "latn",
        // Format the Gregorian civil day independently of geographic timezone.
        timeZone: "UTC",
        month: monthFormat,
        day: "numeric",
      });
      return formatter.resolvedOptions().calendar === id ? formatter : null;
    } catch {
      return null;
    }
  };

  const calendarParts = (formatter: Intl.DateTimeFormat, target: number) => {
    const parts = formatter.formatToParts(new Date(target * 86_400_000));
    return {
      month: parts.find((part) => part.type === "month")?.value,
      day: Number(parts.find((part) => part.type === "day")?.value),
    };
  };

  const isHanukkahWindow = () => {
    if (month < 11 && month !== 1) return false;
    const hebrew = calendar("hebrew", "long");
    if (!hebrew) return false;
    // Hanukkah spans eight Hebrew civil dates. This follows midnight, not sunset.
    const current = calendarParts(hebrew, today);
    if (current.month === "Kislev") return current.day >= 25;
    if (current.month !== "Tevet") return false;
    if (current.day <= 2) return true;
    if (current.day !== 3) return false;
    const first = calendarParts(hebrew, today - 7);
    return first.month === "Kislev" && first.day === 25;
  };

  const getEidTheme = () => {
    // Umm al-Qura's civil dates are a theme convention, not a local moon-sighting
    // claim. Browsers without this calendar continue to Christmas or the season.
    const hijri = calendar("islamic-umalqura", "numeric");
    if (!hijri) return undefined;
    const current = calendarParts(hijri, today);
    if (current.month === "10" && current.day >= 1 && current.day <= 3) return "eid-al-fitr";
    if (current.month === "12" && current.day >= 10 && current.day <= 13) return "eid-al-adha";
    return undefined;
  };

  const getSeason = () => {
    // Meteorological Northern Hemisphere seasons, as a site design convention.
    if (month >= 3 && month <= 5) return "spring";
    if (month >= 6 && month <= 8) return "summer";
    if (month >= 9 && month <= 11) return "autumn";
    return "winter";
  };

  // Fixed, narrow dates and site anniversaries outrank the longer windows.
  const fixedDays: Record<number, string | undefined> = {
    101: "new-year",
    214: "valentine",
    1031: "halloween",
    1119: "gta6",
    1121: "tails", // Japan's Sonic the Hedgehog 2 launch: https://sonic.sega.jp/SonicOrigins/about/
    1224: "christmas",
    1225: "christmas",
    1231: "new-year",
  };
  const monthDay = month * 100 + day;
  const fixedTheme = fixedDays[monthDay];
  if (fixedTheme) return fixedTheme;
  if (dates.diwali[year] === monthDay) return "diwali";
  if (isEasterWindow()) return "easter";
  if (isLunarNewYearWindow()) return "lunar-new-year";
  if (isHanukkahWindow()) return "hanukkah";
  const eid = getEidTheme();
  if (eid) return eid;
  if (month === 10 && day >= 25) return "halloween";
  if (month === 12 && day <= 26) return "christmas";
  return getSeason();
}
