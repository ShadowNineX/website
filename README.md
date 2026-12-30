# ShadowNine.dev

A quiet personal Astro site for ShadowNine's projects, notes, music corner, and small web experiments.

Astro builds the journal as static HTML. Home opens on Alex’s projects and the latest field notes. The Notes archive supports shareable searches with `?q=` and a random pick from the results. Explore pairs the profile and music links with related entries and an optional listening shelf.

## Stack

- Astro 7
- Tailwind CSS 4
- TypeScript strict mode
- Bun

## Local Commands

```sh
bun install --frozen-lockfile
bun run dev
bun test
bun run build
bun run preview
```

`bun run build` writes the static production output to `dist/`.

## Appearance calendar

The default **Auto** preference uses the visitor's local date and needs no location permission, backend, or rebuild. Northern meteorological seasons are the design baseline. A named theme overrides Auto until the visitor switches back. Tails, GTA6, and Shadow are year-round choices. The selector shows the currently active edition while Auto is selected. Yi follows its own design.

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

## Edition artwork

Home and Explore use seventeen illustrated editions. GTA6 and Tails’s Explore page reuse existing artwork. The other plates, including Shadow’s red hangar scene, are generated illustrations made for this site and identified in their captions. The art ships locally as WebP. Descriptions and crop anchors live in `src/config/editions.ts` and `src/components/WorldPlate.astro`. Blog posts use their own cover art.

The gallery in the header changes the edition. Select the little object on the book’s edge or the print itself to see the artwork at a larger size. Close the dialog with Escape. The themed objects, desk, paper and workshop sketches in `src/assets/journal/` were made for this site. The original flying clip and reduced-motion still share a wood frame on Explore.

The print uses canvas motion and pointer and scroll parallax. On wide screens tsParticles draws seasonal shapes in the desk margins. Three.js lights the binding rings on Home and Explore when the pointer or scroll position changes. The desk effects load only above 840 CSS pixels with motion enabled. The binding uses an SVG when WebGL2 is unavailable. The pause controls share state across the desk, print, viewer and clip.

Reduced motion keeps the still artwork. The gallery falls back to a native selector when the browser lacks popovers. Without JavaScript, the journal retains the default artwork, links, complete archive and listening shelf. The inactive theme and search controls stay out of the way.

### Review a change

Run `bun test`, build, then preview. Try a small phone, laptop and ultrawide viewport. Rotate between portrait and landscape, switch editions, enlarge and pause the print, then follow a link. Check that the selected edition and pause state follow Astro navigation. Search for a note, open it and use Back. Check the same pages with reduced motion and with scripting disabled.

## Edition type

Self-hosted Latin WOFF2 files provide Caveat for handwritten headings, Yellowtail for the name, Newsreader for stories, Bricolage Grotesque for tabs and project names, and Source Sans 3 for reading. GTA6 uses Bodoni Moda for story titles. Source Sans 3 and Bodoni Moda come from Fontsource and the other faces come from Google Fonts. Yellowtail uses Apache 2.0. The remaining faces use the SIL Open Font License 1.1. License files ship in `public/licenses/`.

## Deployment

Pushes to `main` automatically deploy the site to Coolify through the configured GitHub webhook.

## Structure

- `src/pages/` contains Astro routes.
- `src/layouts/Layout.astro` wraps the shared page chrome and SEO head.
- `src/components/` contains shared Astro components.
- `src/content/blog/` stores the note posts.
- `src/lib/` contains shared route and SEO helpers.
