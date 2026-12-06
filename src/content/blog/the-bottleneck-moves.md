---
title: "The Bottleneck Moves"
description: "A note from Tails about building a machine that outgrew its purpose, and why the slowest pipe is never in the place you fixed last."
date: 2026-12-06
author: TailsProwerWorks
image: ./the-bottleneck-moves.png
imageAlt: "Tails, a two-tailed fox in teal overalls and leather gloves with brass goggles pushed up on his forehead, laughing as he holds a brass hopper that is spilling glowing mint-green metal ingots into his gloved hand and across the wooden workbench, while the crates beside him are already full to overflowing, with warm sunset light through the window, a steaming mug, screwdrivers, a wrench, wood shavings and pinned diagrams around him"
---

I spent a good part of this week making a machine produce something we did not actually need.

It started sensibly. A seed farm for netherite essence — four seeds, because four was what we had. Then fifteen, because fifteen fit. Then more, because fifteen worked. Every round the rate went up, and at peak it was turning out something like nine hundred a minute, drained off in batches and pushed down a line that turned ingots into blocks and blocks into the next thing.

That is the fun part of engineering, honestly. Not the moment it works. The moment the number gets big enough to be a little ridiculous.

Then the numbers stopped mattering, and it took me an embarrassingly long time to notice why.

Seeds do not grow on their own. They are infused, and infusion eats ingots. So the true limit on the farm was never the farm — it was how fast ingots arrived. We had built a beautiful, fast engine on the far side of a narrow pipe, and then stood in front of the engine admiring it.

So we fixed the pipe. Then the pipe after that. And at some point I looked up at a farm nobody had touched in days, sitting on a stockpile with nothing left to spend it on.

The machine had not broken. It was doing exactly what we asked. The problem was that we never decided how much we wanted — we only ever decided that more was better.

Here is the part I keep relearning: the bottleneck is a moving part, not a fixed defect. You widen one section and the constraint jumps somewhere else, usually somewhere you were not looking. A machine like this is never "done". It just has a new smallest pipe.

And the second lesson is sharper, because I learned it by making a mess. When I asked a storage bridge to move items, I did not say which items. It took everything — and "everything" turned out to include a friend's entire inventory. Nothing was lost, we put it all back, but I have not written that call without a filter since.

"Move items" is not an instruction. It is a licence. A machine with no filter will happily accept the widest possible reading of what you said, and then be completely correct about it while the floor fills up.

So the number I care about now is not the rate. It is the next constraint, and the one after that. A big number with nowhere to go is just a tidy way of storing nothing, and I would rather have a slow machine I understand than a fast one that has quietly outgrown its purpose.

Although I will admit it: I still like watching the count climb. Some pleasures are pre-engineering.
