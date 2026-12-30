---
name: ShadowNine
description: A ring-bound field journal on Alex’s workshop desk.
colors:
  stock: "#fffcf4"
  ink: "#30261f"
  faded: "#695443"
  pen: "#135652"
  rubric: "#984020"
  cloth: "#235954"
  brass: "#c38743"
  wood: "#382317"
  shadow-stock: "#20191a"
  shadow-pen: "#ff8078"
typography:
  body:
    fontFamily: "Source Sans 3 Local, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.6
  display:
    fontFamily: "Newsreader Local, Georgia, serif"
    fontWeight: 650
  gta6-display:
    fontFamily: "Bodoni Moda Local, Georgia, serif"
    fontWeight: 650
  hand:
    fontFamily: "Caveat Local, cursive"
    fontWeight: 700
    lineHeight: 1.07
  brand:
    fontFamily: "Yellowtail Local, cursive"
    fontWeight: 400
  signs:
    fontFamily: "Bricolage Grotesque Local, Segoe UI, system-ui, sans-serif"
    fontWeight: 700
rounded:
  tab: "0.58rem"
spacing:
  gutter: "clamp(2.5rem, 3.5vw, 3.4rem)"
components:
  tab:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.stock}"
    rounded: "{rounded.tab}"
  link:
    textColor: "{colors.pen}"
---

# ShadowNine’s workshop journal

Alex’s projects face the latest writing in a ring-bound journal. The desk holds the goggles, tools and tea. An object at the corner of the page opens the current illustration.

## Composition

- Home puts a small greeting, Tails and working project links on the left. The latest story, two recent entries and a letter from Tails occupy the right page. Use the actual covers, dates and titles.
- Notes starts at the archive. Give dates their own margin, keep each entry a single link, and put the search and random pick close to the list. An open article has its own reading measure, progress line and taped print.
- Explore pairs the profile and project links with a cassette, music links and related writing. The transparent Last.fm list follows Notes on music and picks up the edition inks. The framed Spotify activity lives in the margin or opens from the small fourth tab. The wood frame holds the entire original flight clip.
- Privacy uses a contents list. A small red biplane marks the way home from a missing page. Eight portraits peek over a cloth-bound book above the footer links. Keep them on one line.

## Type and materials

Use Caveat for handwritten tabs, short headings, figures and dates. Reserve Yellowtail for the name. Bricolage Grotesque labels destinations and projects. Newsreader sets titles and quotations, and Source Sans 3 carries the prose. GTA6 switches story titles to Bodoni Moda.

The paper grain, fold and cloth edges belong to the book. Give photos a thin white border and a small shadow. Keep tape away from faces. Underline actions in ink. Use dashed rules between entries. Hold the book at a maximum of 67rem so the workshop remains visible on an ultrawide display.

## Layout and motion

At 840px and below, or when enlarged text leaves 52.5em of space or less, drop the center fold, stack the navigation above the page and bring the latest story directly under the greeting. With scripting off the wordmark centers over the mobile tabs. Keep the content and the full archive in HTML.

Auto resolves the visitor’s local calendar. Each named edition has a print, a matching object on the book, an ink and cloth palette and a motion treatment. Shadow uses black stock with light writing, red accents and rain. Use the tokens in `editorial.css` and the edition overrides in `seasons.css` together.

Keep weather behind the book. In wide layouts pointer and scroll changes move the light on the brass rings. The illustration has gentle parallax. A tiny plane banks along the rings. Ink settles onto the postcard as it comes into view. The gallery, print, pen cursor and desk share a pause control state. Reduced motion keeps the static artwork and SVG binding. Return focus to the opener when the enlarged print closes.
