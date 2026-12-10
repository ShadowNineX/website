---
name: ShadowNine
description: A warm developer field journal with Tails, GTA6 Afterglow, and automatic seasons.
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
    fontFamily: "Fraunces Local, Georgia, serif"
    fontWeight: 650
    lineHeight: 1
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

ShadowNine is a developer journal with sixteen editions. Home presents projects, writing, and the person behind both. Explore is a compact directory, while the Notes index and articles behave like parts of the same publication.

Tails is an illustrated restoration manual, GTA6 Afterglow an Ocean Drive night guide, and Christmas a candlelit facing-page spread. Each seasonal edition has its own illustrated scene, crop, and composition rather than a palette swap. Dates and layouts never conceal or change route content. Auto resolves the visitor's local date before paint, shows the active edition in the selector, and respects a saved manual choice. The Yi tribute remains unmanaged.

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

Source Sans 3 is the body and controls face. Fraunces sets the blog and most editions; on the Tails cover, its softer cut makes the title feel printed rather than technical. Bodoni Moda is reserved for Ocean Drive display type outside the blog. Keep body and navigation comfortably readable at 320px. Managed pages serve the font files themselves; Yi retains its own typography.

## Layout

- **Home:** Theme-specific desktop grids change the relationship between the introduction, artwork, and featured note. Below the fold, projects and journal entries stay easy to scan. Use a sensible single-column reading order on narrow screens.
- **Explore:** Keep every destination a real link in a grouped directory. Rearrange the identity, photograph, and directory for the edition without changing keyboard order. Music previews use a native disclosure; the original GIF sign-off has a reduced-motion still.
- **Notes:** Repeat the archive's lead image and typography on the article cover. Center the body column, not the lines of prose. The reading bar tracks the article body alone. Continue with the next older note as a facing cover; no scroll takeover.
- **Images:** Keep text outside the illustration and describe the active scene below it. Use the site’s existing character art as the reference: real character silhouettes, one grounded light source, and intentional crops, never documentary stand-ins. Put new edition artwork and its captions in `public/editions/` and `src/config/editions.ts`.

## Interaction and material

Use trim rules, type, and whitespace to organize the page. Avoid generic glass panels, glows, overlaid UI, and fake dashboard elements. Keep navigation and the theme selector quiet and predictable. Controls retain native keyboard behavior, clear focus indicators, and visible labels. Each edition uses the same semantic color roles regardless of its palette.
