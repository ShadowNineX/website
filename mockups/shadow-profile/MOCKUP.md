# ShadowNine’s GitHub journal

**UNREVIEWED · Local 100x mockup.** No deployment or edit to the profile repository.

## Idea

A visitor opens one black journal in the profile README. The red hangar leads into recent projects, a taped print of the latest note, and the most recent track on a cassette. The next spread pairs the live Chaos Ledger with the new Brothers illustration. The animated contribution trail leads to a brass-framed Shadow print. Under the illustration, ordinary links open the projects and the full text index.

**Does one website-generated SVG feel like opening the Shadow journal on GitHub?**

**Holds.** The wide image reads like a spread, the narrow print reads from top to bottom, and the links stay usable independently of the art. The image is pinned to the site's Shadow edition regardless of GitHub's appearance setting.

## Run

From the website checkout with its existing Bun dependencies installed, run `bun mockups/shadow-profile/preview.ts`. Open [the local profile](http://127.0.0.1:4396/). No token, third-party packages beyond the site dependencies or GitHub login needed. The public APIs require an internet connection.

Use `bun mockups/shadow-profile/preview.ts --build` for a fresh local export to `mockups/shadow-profile/.100x/export/`. Open `index.html` there to see it. The animated trail still loads from GitHub. The generated `README.md` includes the intended public hotlinks for the responsive spreads and closing print in `github/`. Those public paths are proposals and are not yet hosted. The server's README link uses actual loopback URLs for testing.

## Three things to check

1. Press **Rebuild from GitHub** and watch the fetch time change. Compare the three projects with the current public push order. The clock and button belong to the preview only.
2. Narrow the browser below 760 pixels. The picture element selects a phone-sized composition. Check that the note and the radio follow the projects.
3. Open the full text index and follow a repository link. The image links to the workshop, and the project, article and music destinations work as real HTML links.

## Where the content comes from

- Every startup, rebuild and export requests the current public GitHub user and all pages of that user's public repositories using the website's configured GitHub handle. The list excludes forks, archived and disabled repositories and the profile repository. The totals count stars and distinct primary languages on this same set. The latest three are sorted by push time. No repository names, descriptions, dates, language counts or star totals are saved in the generator. The Chaos Ledger counts one primary language per project and groups the rest after the top five. A GitHub fetch failure aborts that build. The running server retains the prior preview and reports an error.
- The journal provides the introduction, site URL, edition colors, print, lettering, latest illustrated published note, footer and music links. The Last.fm track comes from the same public recent-plays provider used by Explore. Failure leaves a link to the profile with a history-unavailable message.
- The exported spreads embed fonts and images directly because [SVGs in image contexts restrict external resources](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image). The README uses [GitHub's picture pattern](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-on-github/quickstart-for-writing-on-github#adding-an-image-to-suit-your-visitors) so one image displays at a time. GitHub loads the result through [its image proxy](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-anonymized-urls#troubleshooting-issues-with-camo). Even fresh builds can take time to appear.

## What is simulated

The GitHub column and refresh button run locally. Browser shots show this column, not the live github.com renderer or its image cache. The fields use live responses. Long names and descriptions can be shortened for the illustration, with full text below it. The mobile breakpoint, variable text fitting and embedded type still need testing on GitHub. This is a new presentation of the profile. The artwork in `brothers.png` is the supplied replacement, kept uncropped. The original Shadow footer comes from the profile's public assets on every build. The animated trail points to the existing GitHub output branch and follows the weekly snake workflow schedule. The old lemon drawer and badge list are omitted. The old README and its daily workflow remain intact.

## Replace before building properly

The illustrations, textures, binding, cassette and portraits come from this website's `public/editions/`, `src/assets/journal/` and `src/content/blog/`. The owner provided `brothers.png` and the profile footer. The live contribution SVG uses the profile’s existing Platane/snk workflow. The embedded Yellowtail, Bricolage Grotesque, Source Sans 3 and Caveat files come from `src/assets/fonts/`. Retain the Apache and SIL Open Font license notices in `public/licenses/` with any published package. Replace the prototype's source-text extraction with shared Astro content, identity and palette modules. Use a single published data snapshot for both image sizes and the text links. Validate output, cache behavior and the hosting paths before changing the profile.

## Full build brief

Build the Shadow journal profile from the website's own edition tokens, local artwork, Astro collections and public GitHub and Last.fm data. Fetch all public GitHub pages once per rebuild and keep the last successful publication if a required source is unavailable. Render two self-contained SVGs and the accessible linked README from the same data. Serve the images through the site's Caddy build with revalidation, then have the profile's existing workflow consume the generated README after a successful deployment. Keep profile-specific links and extras. Coordinate the current workbench schedule with the website's refresh cadence. Test the actual GitHub rendering and phone selection, long text and failed source requests before publishing the profile.
