# ShadowNine.dev

A quiet personal Astro site for ShadowNine's projects, notes, music corner, and small web experiments.

Astro builds the journal as static HTML. Home opens on Alex’s projects and the latest field notes. The Notes archive supports shareable searches with `?q=` and a random pick from the results. Explore opens with an airmail postcard and illustrated links. A live Last.fm print sits directly beneath Notes on music.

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
bun tests/social-preview.ts
bun run preview
```

`bun run build` writes the static production output to `dist/`. It generates a versioned 64px PNG favicon from the public GitHub avatar configured in `src/config/github.ts`. If the download fails, the build uses the saved portrait in `src/assets/github-avatar.jpg`.

Shared links use a large 1200×630 preview with the Shadow hangar and a coral accent. Notes keep their own covers at up to 1200×630 without enlarging older images. Crawlers see the color in the HTML, and the browser applies the active edition’s color when the page loads.

## GitHub profile

`bun run build` finishes by running `scripts/profile/build.ts`. Astro selects the latest published illustrated note. The generator shares the site introduction, music settings, portraits and Shadow palette with the journal. It packages the supplied Brothers print and the original profile footer, fetches the public GitHub account and every page of its repositories, and reads recent Last.fm metadata. The published files are in `dist/github/`.

- `README.md` is the complete, generated profile. Its five website image URLs include content versions for GitHub's image proxy.
- `shadow.<digest>.svg` and `shadow-compact.<digest>.svg` contain the workbench, note, radio and portraits.
- `ledger.<digest>.svg` and `ledger-compact.<digest>.svg` pair language counts with the Brothers artwork. `closing.<digest>.svg` frames the Shadow footer.
- `note.json` holds the published note URL and cover path. The larger local artwork bundle in `.astro/` stays outside the web root.

The generator counts public, non-fork, active projects owned by the account, excluding the profile itself. Each project contributes one primary language. Unknown languages are grouped as Unspecified. The three most recently pushed projects appear first. An incomplete GitHub fetch fails the build before publication. Last.fm is optional and its direct link survives an outage.

Daily refreshes write the new images before replacing the README. GitHub commits a verified copy of the five prints alongside the profile in `assets/journal/`. If a replacement container lacks a linked image, Caddy serves the exact version from that directory. This also covers a cached container that predates the last daily refresh.

Caddy serves static files on port 80. The Docker runtime also runs a bundled Bun task without a listening port. At 05:35 UTC it refreshes the profile and Last.fm data using the same artwork. A late start catches up, and a failed refresh retries after 15 minutes. Only the GitHub output folder is writable by the task under the web root. The profile repository's existing 06:23 UTC workflow verifies the new images before accepting the README. Its weekly contribution trail remains independent.

Use `bun test tests/profile.test.ts` for the data and timing checks. Run `bun run build` followed by `bun run preview` to inspect `/github/README.md` and the SVGs. Deploy the site before changing the profile consumer. The profile's public `assets/shadow-footer.png` must stay available for the next site build.

For a local build after hitting GitHub's anonymous quota, set `JOURNAL_USE_GH=1` with the signed-in GitHub CLI installed. The CLI handles authentication for the same public account and repository reads. Docker and the scheduled refresh use the public API directly.

## Appearance calendar

The default **Auto** preference uses the visitor's local date and needs no location permission, backend, or rebuild. Northern meteorological seasons are the design baseline. A named theme overrides Auto until the visitor switches back. Tails, GTA6, and Shadow are year-round choices. The selector shows the currently active edition while Auto is selected.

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

The gallery in the header changes the edition. Select the little object on the book’s edge or the print itself to see the artwork at a larger size. Close the dialog with Escape. The themed objects, desk, paper and workshop sketches in `src/assets/journal/` were made for this site. The original flying clip and reduced-motion still share a wood frame on Explore. Eight individually generated portraits sit along a small cloth binding in the shared footer. These are static, locally served WebP illustrations. Yi appears here and has no separate route.

The print uses canvas motion and pointer and scroll parallax. On wide screens tsParticles draws seasonal shapes in the desk margins. Three.js lights the binding rings and banks a miniature biplane along the spine of Home and Explore as you scroll. The desk effects load only above 840 CSS pixels when the spread has room for two pages and motion is enabled. The binding uses an SVG when WebGL2 is unavailable. The pause controls share state across the desk, print, viewer, cursor, scroll effects and clip.

Each edition has an enamel pen, a pointing glove and a text cursor. Sharp generates the transparent PNGs at build time. CSS cycles six pen frames on fine pointers with motion enabled. Reduced motion keeps a static pen. Touch-only and forced-color modes keep the system defaults.

The framed Spotify activity sits beside the journal on roomy screens. The stitched Spotify tab opens the same frame at smaller sizes. The Spotify frame and equalizer use the edition’s dark and bright colors while preserving the original album artwork. Both listening widgets link to the original profiles. The Last.fm widget uses a transparent background and reads each edition’s ink, pen, muted text and accent colors. Both images depend on third-party services.

Reduced motion keeps the still artwork. The gallery falls back to a native selector when the browser lacks popovers. Without JavaScript, the journal retains the default artwork, links, complete archive and music links. The inactive theme and search controls stay out of the way.

### Review a change

Run `bun test`, build, then preview. Check the header at 200% text size with motion enabled, then Shift+Tab back through the edition list to Auto. Keep the focused option visible. Try a small phone, laptop and ultrawide viewport. Rotate between portrait and landscape, switch editions, enlarge and pause the print, then follow a link. Check that the selected edition and pause state follow Astro navigation. Search for a note, open it and use Back. Check the same pages with reduced motion and with scripting disabled.

## Edition type

Self-hosted Latin WOFF2 files provide Caveat for handwritten headings and tabs, Yellowtail for the name, Newsreader for stories, Bricolage Grotesque for destinations and project names, and Source Sans 3 for reading. GTA6 uses Bodoni Moda for story titles. Source Sans 3 and Bodoni Moda come from Fontsource and the other faces come from Google Fonts. Yellowtail uses Apache 2.0. The remaining faces use the SIL Open Font License 1.1. License files ship in `public/licenses/`.

## Deployment

Pushes to `main` trigger the Coolify webhook. The Dockerfile builds Astro with Bun and serves `/app/dist` through Caddy on HTTP port 80. Coolify’s reverse proxy forwards requests to the container. HTTPS stays upstream. In Coolify, use the Dockerfile build pack and port 80 with the static publishing wrapper disabled to run Caddy directly. The compiled files remain at the previous publish path for compatibility.

```sh
docker build -t shadownine .
docker run --rm -p 127.0.0.1:8080:80 shadownine
```

Check `/blog`, a note under `/blog/`, and `/linktree` for HTTP 200. A missing URL should return the illustrated 404 with status 404.

## Structure

- `src/pages/` contains Astro routes.
- `src/layouts/Layout.astro` wraps the shared page chrome and SEO head.
- `src/components/` contains shared Astro components.
- `src/content/blog/` stores the note posts.
- `src/lib/` contains shared route and SEO helpers.
