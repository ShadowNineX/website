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

  // Fixed, narrow holidays outrank the longer windows.
  if ((month === 12 && day === 31) || (month === 1 && day === 1)) return "new-year";
  if (month === 2 && day === 14) return "valentine";
  if (month === 10 && day === 31) return "halloween";
  if (month === 12 && (day === 24 || day === 25)) return "christmas";
  if (dates.diwali[year] === month * 100 + day) return "diwali";

  // Gregorian computus (Meeus/Jones/Butcher). Compare civil dates as UTC day
  // numbers so a DST change won't shorten or extend the display window.
  const dayNumber = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / 86_400_000;
  const today = dayNumber(year, month, day);
  if (month === 3 || month === 4) {
    const floor = Math.floor;
    const a = year % 19;
    const b = floor(year / 100);
    const c = year % 100;
    const h = (19 * a + b - floor(b / 4) - floor((b - floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * floor(c / 4) - h - c % 4) % 7;
    const n = h + l - 7 * floor((a + 11 * h + 22 * l) / 451) + 114;
    const easter = dayNumber(year, floor(n / 31), n % 31 + 1);
    if (today >= easter - 2 && today <= easter + 1) return "easter";
  }

  if (month <= 2) {
    // Official HKO dates remove a known ICU discrepancy for February 6, 2027.
    // Outside the included date range, let the ordinary seasonal theme apply.
    const start = dates.lunarNewYearStart[year];
    if (start) {
      const first = dayNumber(year, Math.floor(start / 100), start % 100);
      if (today >= first && today < first + 3) return "lunar-new-year";
    }
  }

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
      if (formatter.resolvedOptions().calendar !== id) return null;
      return formatter;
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

  // Hanukkah spans eight Hebrew civil dates. This follows midnight, not sunset.
  if (month >= 11 || month === 1) {
    const hebrew = calendar("hebrew", "long");
    if (hebrew) {
      const current = calendarParts(hebrew, today);
      if (current.month === "Kislev" && current.day >= 25) return "hanukkah";
      if (current.month === "Tevet") {
        if (current.day <= 2) return "hanukkah";
        if (current.day === 3) {
          const first = calendarParts(hebrew, today - 7);
          if (first.month === "Kislev" && first.day === 25) return "hanukkah";
        }
      }
    }
  }

  // Umm al-Qura's civil dates are a theme convention, not a local moon-sighting
  // claim. Browsers without this calendar continue to Christmas or the season.
  const hijri = calendar("islamic-umalqura", "numeric");
  if (hijri) {
    const current = calendarParts(hijri, today);
    if (current.month === "10" && current.day >= 1 && current.day <= 3) return "eid-al-fitr";
    if (current.month === "12" && current.day >= 10 && current.day <= 13) return "eid-al-adha";
  }

  if (month === 10 && day >= 25) return "halloween";
  if (month === 12 && day <= 26) return "christmas";
  // Meteorological Northern Hemisphere seasons, as a site design convention.
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}
