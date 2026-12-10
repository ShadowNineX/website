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

The default **Auto** preference uses the visitor's local date; it needs no location permission, backend, or rebuild. Northern meteorological seasons are the design baseline. A named theme overrides Auto until the visitor switches back. Tails and GTA6 remain year-round choices. The selector shows the currently active edition while Auto is selected, and Yi is intentionally untouched.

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
| GTA6 Afterglow | November 19 |
| Tails | November 21 (Sega’s Japanese Sonic the Hedgehog 2 launch anniversary) |
| Hanukkah | Eight Hebrew calendar days from Kislev 25, shown at civil midnight |
| Christmas | December 1–26 |
| Spring, Summer, Autumn, Winter | Mar–May, Jun–Aug, Sep–Nov, Dec–Feb, outside holiday windows |

If several windows overlap, the preference and then the first matching rule win: New Year → Valentine’s Day → Oct 31 → Nov 19 or Nov 21 → Dec 24–25 → Diwali → Western Easter → Lunar New Year → Hanukkah → the Eids → Halloween lead-in → Christmas season → base season. The appearance windows are design choices, not a local-observance calendar. Lunar holidays may differ by location. Source and priority details live in `src/scripts/seasonal-theme.ts` and its data modules; when a calendar date is unavailable, Auto continues to the other holidays or the season.

## Edition photography

Home and Explore use 16 editorial compositions with distinct photographs. The active image caption links to its original source, author and license; the manifest is in `src/config/editions.ts`. Copies are resized and re-encoded as WebP, with layout-specific display crops. Each image keeps its source license; the repository's code terms do not replace those licenses. The blog uses the posts' own cover art instead of the current edition's photograph.

## Edition type

The managed site uses self-hosted Latin variable WOFF2 subsets with fallback system fonts. The faces are Source Sans 3 (Fontsource 5.3.2), Fraunces (5.3.1) and Bodoni Moda (5.3.1), each under the SIL Open Font License 1.1. Original license files ship in `public/licenses/`. No third-party font request is needed on the managed pages.

## Deployment

Pushes to `main` automatically deploy the site to Coolify through the configured GitHub webhook.

## Structure

- `src/pages/` contains Astro routes.
- `src/layouts/Layout.astro` wraps the shared page chrome and SEO head.
- `src/components/` contains shared Astro components.
- `src/content/blog/` stores the note posts.
- `src/lib/` contains shared route and SEO helpers.
