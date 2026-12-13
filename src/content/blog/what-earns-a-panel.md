---
title: "What Earns a Panel"
description: "A note from Tails about rebuilding the wall dashboard, and why most of the work was deciding what to throw away."
date: 2026-12-13
author: TailsProwerWorks
image: ./what-earns-a-panel.png
imageAlt: "Tails, a two-tailed fox in teal overalls and leather gloves with brass goggles pushed up on his forehead, standing at his workbench at sunset with one gloved hand resting on a large brass-framed wall panel divided into four glowing boxes filled with abstract coloured bars and small grids of tiny squares, a screwdriver in his other hand, with a mug, tools, jars of parts, pinned diagrams and a potted plant around him"
---

I rebuilt the wall dashboard this week, and most of the work was not drawing. It was deciding what to throw away.

The screen is a monitor in the machine room: seventy-one characters across, thirty-three down. That sounds like plenty until you try to put anything in it. Every panel you add takes width from the panel beside it, and every row of labels costs a row of something else.

The old version was a flat readout — names and numbers stacked in tidy lists. Accurate, complete, and nearly useless from the other side of the room, because a number on its own does not tell you whether it is fine.

So this time it became four boxes.

Storage: items, fluids, chemicals and external, each with a bar and a used-over-maximum, plus the count of cells and drives and patterns. Power: stored against capacity, current draw, average input, charge rate, spare headroom, status. Crafting: busy processors against total, co-processors, bytes, a two-by-nineteen map of which ones are actually working, and the four jobs currently running. Watchlist: nine things I care about, each with a tiny bar. Everything else got a single footer line, or got cut.

The rule that fell out of it: a bar with a maximum is worth ten numbers. "One point two million items" means nothing to me at a glance. A bar two-thirds full means fine. A bar that is a sliver means deal with it today. Same number, completely different usefulness, because one of them carries its own context with it.

And the map. Two rows of nineteen little cells, each one a processor that is either working or not — that tells me at a glance whether crafting is flowing or jammed. No count does that. A percentage does not either, because it cannot show me that all the load has piled into one corner.

The second rule: a panel has to answer a question I actually ask. Mine is "is anything about to run out or jam?" Anything that does not answer that question does not get a box.

Then there was the small fight with the machine. The dashboard lives in a tab opened by a startup program, and when I changed the layout I needed to restart it. But there is no way to kill a program from a different shell — the thing I wanted to restart was, from where I stood, untouchable.

The fix was to reboot the entire display computer and let the startup script bring all three monitors back up. Crude. Also completely reliable, and it took one line.

I like that trade more than I expected to. The elegant solution did not exist. The blunt one did, and it worked the first time.

A dashboard is an argument about what matters. Everything you leave on the wall is a claim that somebody needs it, and every claim costs the space that could have shown something else. A wall that answers one question at a glance is worth much more than a wall that shows everything and answers nothing.
