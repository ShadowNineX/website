# ShadowNine.dev

A quiet personal Astro site for ShadowNine's projects, notes, music corner, and small web experiments.

The site is intentionally static and lightweight. It keeps the public surface focused on project work and a few cozy notes, while avoiding the feel of a broad social hub.

## Stack

- Astro 6
- Tailwind CSS 4
- TypeScript strict mode
- Bun

## Local Commands

```sh
bun run dev
bun run astro check
bun run build
bun run preview
```

`bun run build` writes the static production output to `dist/`.

## Appearance calendar

The default **Auto** preference uses the visitor's local date; it needs no location permission, backend, or rebuild. Northern meteorological seasons are the design baseline. A named theme overrides Auto until the visitor switches back. Tails and GTA6 remain year-round choices, and Yi is intentionally untouched.

| Theme | Auto window (inclusive) |
| --- | --- |
| New Year | December 31 and January 1 |
| Valentine’s Day | February 14 |
| Lunar New Year | First three days, Hong Kong Observatory Gregorian dates, 2020–2100 |
| Easter | Good Friday through Easter Monday, Western Gregorian calendar |
| Eid al-Fitr | Shawwal 1–3, Umm al-Qura |
| Eid al-Adha | Dhu al-Hijjah 10–13, Umm al-Qura |
| Diwali | New Delhi Lakshmi Puja date, 2026–2031 |
| Halloween | October 25–31 |
| Hanukkah | Eight Hebrew calendar days from Kislev 25, shown at civil midnight |
| Christmas | December 1–26 |
| Spring, Summer, Autumn, Winter | Mar–May, Jun–Aug, Sep–Nov, Dec–Feb, outside holiday windows |

If several windows overlap, the preference and then the first matching rule win: New Year → Valentine’s Day → Oct 31 → Dec 24–25 → Diwali → Western Easter → Lunar New Year → Hanukkah → the Eids → Halloween lead-in → Christmas season → base season. The appearance windows are design choices, not a local-observance calendar. Lunar holidays may differ by location. Source and priority details live in `src/scripts/seasonal-theme.ts` and its data modules; when a calendar date is unavailable, Auto continues to the other holidays or the season.

## Deployment

Pushes to `main` automatically deploy the site to Coolify through the configured GitHub webhook.

## Structure

- `src/pages/` contains Astro routes.
- `src/layouts/Layout.astro` wraps the shared page chrome and SEO head.
- `src/components/` contains shared Astro components.
- `src/content/blog/` stores the note posts.
- `src/lib/` contains shared route and SEO helpers.
