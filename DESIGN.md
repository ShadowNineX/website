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
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontWeight: 650
    lineHeight: 1
  gta6-display:
    fontFamily: "Barlow Condensed, Space Grotesk, sans-serif"
    fontSize: "clamp(3.4rem, 5.6vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.98
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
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

The shared design is a warm developer field journal. The homepage uses a short masthead, a theme artwork plate, one reading column, and a margin index. Explore pairs a compact identity and theme illustration with open destination rows grouped by intent. Notes, articles, and the standalone Yi tribute keep their established compositions.

Tails retains indigo and warm amber marks, with the original workshop art on Home and the Tornado cockpit on Explore. GTA6 keeps its plum, apricot, pink and teal Afterglow, flat edges and condensed type. Christmas retains evergreen, candlelight and the winter-night plate. Calendar palettes add distinct artwork and tune the same semantic tokens; they never change layout, route state, or meaning.

The native selector stores the visitor's choice under `shadownine-theme`. Auto is the default and resolves the effective theme from the visitor's local date before paint. All presets remain manually selectable, and Yi remains unmanaged.

**Key Characteristics:**
- Cozy workshop / warm Miami-dusk Afterglow
- Shared semantic tokens, three palettes
- Plain readable body text; bold display contrast per theme

## Colors

Tails values live in `src/styles/global.css`; GTA6 and Christmas override the same roles in `src/styles/themes.css`. `src/styles/seasons.css` owns the rest of the seasonal palettes and the shared `--season-plate` artwork token. Controls use semantic colors, not case-specific paint.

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

**Body Font:** Space Grotesk (with ui-sans-serif/system fallbacks) in all themes. **Tails and Christmas Display:** Fraunces (with Georgia). **GTA6 Display:** local Barlow Condensed ExtraBold, falling back to Space Grotesk/sans-serif; the font file is OFL-licensed. **Mono:** JetBrains Mono.

### Hierarchy
- **Display:** Tails Fraunces, 650, `clamp(3.3rem, 8vw, 7.6rem)`; GTA6 Barlow Condensed 800, `clamp(3.4rem, 6.7vw, 6rem)`.
- **Headline:** Fraunces baseline; GTA6 uses Barlow Condensed 800 with `line-height: 0.98` and `letter-spacing: -0.025em`.
- **Body:** Space Grotesk, `1rem`, plain and readable.
- **Label:** Space Grotesk or JetBrains Mono where the existing component calls for a technical label.

## Layout

The shared site shell uses the existing navigation and footer. Home uses a 77rem maximum, a broad journal column and a 12–15.5rem margin rail. Under 810px the rail becomes an inline page index; below 520px the note, build and metadata layouts reflow rather than truncating. The theme plate is decorative and uses distinct existing or vector artwork for each preset. Keep reading text out of the picture.

Explore is a two-column journal spread on desktop, with the identity/art at left and Build, Find me, and Listen destinations in open rows at right. On mobile identity and artwork stack ahead of real links. The listening shelf opens inline with a native disclosure; the original GIF sign-off uses a still image when reduced motion is requested.

## Elevation & Depth

Tails uses layered translucent panels and deep ambient shadows (`0 24px 80px rgb(4 5 20 / 0.34)`), with occasional accent glow. GTA6 is intentionally flat for projects, notes, links, privacy content, and article prose: those surfaces have no fill, border, radius, or shadow. The masthead now uses a compact profile with rules and a real avatar, without an image overlay.

## Shapes

Controls use rounded rectangles (`0.85rem` buttons/nav, `0.75rem` selector). Tails panels are generously rounded (`1.5rem`). GTA6 content rows remain open and unrounded; its artwork plate uses a small corner radius. Pills remain fully rounded (`999px`). Borders use the theme’s `--line`/`--line-bright` tokens.

## Components

### Buttons
- **Primary:** `.button`, themed accent background and dark text; `0.85rem` radius.
- **Secondary:** `.button-soft`, panel/soft background and paper text.
- **Hover / Focus:** existing transitions and visible `:focus-visible` treatment; preserve the theme’s accent border/glow behavior.

### Selector
- **Style:** native labeled `<select data-theme-select>` with a `0.75rem` radius, theme panel background, and keyboard-native interaction.
- **State:** disabled until the controller synchronizes; explicit changes persist to `shadownine-theme`.

### Navigation
- **Style:** shared `.nav-dial` is a sliding navigation rail, not separate cards. It uses inherited theme colors, three equal destinations, and a `0.2rem` rounded rail that follows the active or hovered route.
- **States:** controls are `2.75rem` (`44px`) minimum height; CSS-only hover/focus moves the rail and nudges icons/arrows. Unmatched routes render no rail. Reduced motion removes these transitions, and compact layouts retain icon controls with accessible labels.

### Open Content Rows
- **Style:** GTA6 projects, notes, links, privacy items, and article prose are transparent, borderless shells with top/bottom rules where already present; projects use open rows with a `1.5rem` icon/title-to-copy grid gap.

### Journal Margin
- **Profile:** Real GitHub avatar and identity, with only verified GitHub statistics. No fabricated numbers when the provider is unavailable.
- **Index:** A sticky shortcut rail on wide screens, and an inline set of links on narrow screens. Section headings have a sticky-navigation scroll margin.

### Signature Artwork
- **Style:** Tails and GTA6 use existing source imagery converted to WebP. Christmas keeps its existing evergreen backdrop and adds a matching geometric plate; occasions use geometric plates from `src/assets/themes/`. The artwork never contains required UI text.

### Explore Directory
- **Style:** Explore uses a compact identity with a landscape artwork plate beside its grouped directory. Destination rows remain real anchors with thin rules and responsive columns; no generic card shell.
- **Media:** the profile identity feature and live third-party music widgets are retained as real source content. GTA6 uses a Miami dusk Tornado hero scene; Tails and Christmas use the cozy hangar scene. All themes retain the original shared flying banner. Reduced motion uses the static first frame.

## Do's and Don'ts

### Do:
- **Do** use shared semantic variables so Tails and GTA6 stay mapped to the same roles.
- **Do** keep Space Grotesk as body text and use the theme display face only for headings.
- **Do** preserve native selector labels, keyboard behavior, reduced-motion handling, and explicit-choice persistence.

### Don't:
- **Don't** override an explicit theme choice or bake a visit-date holiday into the static build.
- **Don't** apply managed theme styling to Yi.
- **Don't** add wanted stars, HUD elements, grit, crime framing, or invented content.
