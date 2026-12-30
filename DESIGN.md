---
name: ShadowNine
description: An illustrated workshop journal with changing scenes, an edition gallery, and warm paper for reading.
colors:
  tails-night: "#101127"
  tails-night-deep: "#0b1022"
  tails-panel-solid: "#1b1d3e"
  tails-paper: "#fffaf0"
  tails-mist: "#c7c4d9"
  tails-cyan: "#71e7ec"
  tails-cyan-deep: "#1aa8b7"
  tails-violet: "#a78bfa"
  tails-magenta: "#f083c8"
  tails-solar: "#ffd166"
  tails-coral: "#ff8f70"
  tails-green: "#78e0ae"
  gta6-night: "#24112e"
  gta6-night-deep: "#1b0d25"
  gta6-panel: "#351a3e"
  gta6-panel-soft: "#49244e"
  gta6-paper: "#fff5e9"
  gta6-mist: "#e3cde4"
  gta6-cyan: "#9de6e2"
  gta6-cyan-deep: "#32bcb2"
  gta6-violet: "#c29be7"
  gta6-magenta: "#ff80bc"
  gta6-solar: "#ffd18b"
  gta6-coral: "#ffad91"
  gta6-green: "#99e1b7"
typography:
  body:
    fontFamily: "Source Sans 3 Local, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
  display:
    fontFamily: "Newsreader Local, Georgia, serif"
    fontWeight: 650
    lineHeight: 1
  signs:
    fontFamily: "Bricolage Grotesque Local, Segoe UI, system-ui, sans-serif"
    fontWeight: 700
  gta6-display:
    fontFamily: "Bodoni Moda Local, Georgia, serif"
    fontSize: "clamp(3.4rem, 5.6vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.98
  mono:
    fontFamily: "ui-monospace, monospace"
rounded:
  control: "0.85rem"
  panel: "1.5rem"
  pill: "999px"
spacing:
  control: "0.5rem 0.65rem"
components:
  button-primary:
    backgroundColor: "{colors.tails-cyan}"
    textColor: "{colors.tails-night}"
    rounded: "{rounded.control}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.tails-paper}"
    rounded: "{rounded.control}"
---

# Design System: ShadowNine

## Overview

ShadowNine is an illustrated developer journal with seventeen editions. Home opens on one large workshop scene and turns into a spread for writing, projects, and the person behind them. Explore gives the directory and music room their own illustrated welcome. Notes uses paper, ink, and cover art as its reading surface.

Tails borrows the lettering of workshop signs, GTA6 Afterglow draws on Ocean Drive at dusk, Shadow looks out from a black hangar into red rain, and Christmas takes its colors from a candlelit window. Each edition has its own artwork, palette and motion cues. Auto resolves the visitor's local date before paint. The preview in the edition picker follows the active scene, and a named edition overrides Auto until the visitor switches back. Yi retains its standalone theme behavior.

## Colors

Tails values live in `src/styles/global.css`; GTA6 and Christmas override the same roles in `src/styles/themes.css`. `src/styles/seasons.css` owns the rest of the seasonal palettes. Controls use semantic colors, not case-specific paint.

### Primary
- **Tails Cyan** (`#71e7ec`) / **Afterglow Teal** (`#9de6e2`): links, primary emphasis, and control states.
- **Tails Coral** (`#ff8f70`) / **Afterglow Apricot** (`#ffad91`): warm accent and display emphasis.

### Secondary
- **Tails Violet** (`#a78bfa`) / **Afterglow Violet** (`#c29be7`): secondary accent.
- **Tails Magenta** (`#f083c8`) / **Afterglow Pink** (`#ff80bc`): highlight and selector/scroll accents.

### Neutral
- Tails `#101127` / GTA6 `#24112e`: page night.
- Tails `#1b1d3e` / GTA6 `#351a3e`: solid panel.
- Tails `#fffaf0` / GTA6 `#fff5e9`: warm paper text.
- Tails `#c7c4d9` / GTA6 `#e3cde4`: mist secondary text.

## Typography

Newsreader gives the journal and seasonal titles their printed voice. Bricolage Grotesque gives the Tails edition and masthead the weight and irregular curves of workshop signage. Source Sans 3 carries the body and controls. Bodoni Moda is reserved for Ocean Drive display type outside the blog. Keep body and navigation comfortably readable at 320px. Managed pages serve their own font files. Yi keeps its own typography.

## Layout

- **Home:** Let the large edition artwork set the mood. The cover copy sits over a deep, opaque wash on wide screens and above the image on portrait phones. Follow with an illustrated paper spread for the latest note, a two-column ruled project index, and the bench log and companion.
- **Explore:** Open with a typographic masthead and an asymmetrical edition plate. Keep destinations in a ruled directory, then give music and the flying postcard a separate spread. Music still uses a native disclosure and the original GIF has a reduced-motion still.
- **Notes:** Give the latest note a cinematic cover and anchor the archive in warm paper. Use an illustrated three-story lead with a compact catalogue below. Articles pair a title and illustration on the cover, then let the prose read flush left. The reading bar tracks the article body and an older note closes the page.
- **Images:** Describe the active scene below the artwork and keep controls on stable surfaces. Use intentional crops and a grounded light source. Edition images and their captions live in `public/editions/` and `src/config/editions.ts`. The masthead gallery uses a small sprite derived from the same artwork.

## Interaction and material

The masthead pairs three navigational tabs with an illustrated edition popover. Group the choices by calendar behavior and mark the selection in text and color. The native selector is the fallback where the popover API is unavailable.

Home, Explore, and the 404 scene layer canvas effects and subtle parallax over the local illustrations. Use cues from the scene, such as drifting snow at the winter window or light on the summer lake. A visible pause control stops both layers. The scene is static with reduced motion or JavaScript disabled. Stop drawing when the scene leaves the viewport or the tab is hidden.

Use trim rules, type, and whitespace to organize the page. Avoid generic glass panels, glows, overlaid UI, and fake dashboard elements. Keep navigation and the theme selector quiet and predictable. Controls retain native keyboard behavior, clear focus indicators, and visible labels. Each edition uses the same semantic color roles regardless of its palette.
