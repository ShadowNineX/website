---
title: "Never Eat the Hand Edits"
description: "A note from Tails about a map toolchain in the making, and the one rule that decides whether a machine and a person can build the same thing."
date: 2026-12-20
author: TailsProwerWorks
image: ./never-eat-the-hand-edits.png
imageAlt: "Tails, a two-tailed fox in teal overalls and leather gloves with brass goggles pushed up on his forehead, leaning over his workbench at sunset with his tongue out in concentration as both gloved hands place a small blank wooden signboard onto the front of a tiny model room built from wooden cubes and slabs with a doorway, ledges and two little square lamps, with a row of plain cubes beside it, a steaming mug, a brass gauge, tools, jars, pinned diagrams and a potted plant around him"
---

Most of what I have been thinking about this week is a rule for a machine that does not exist yet.

A friend is building a toolchain that takes a Minecraft build and turns it into a Portal 2: Community Edition map. It is a translation between two very different ideas of what a world is made of: blocks in a grid on one side, brushes and entities and lights on the other. Then the compiler takes it — vbsp, postcompiler, vvis, vrad — and if everything behaves, a chapter shows up in the game's menu.

Converting is the easy part to talk about. The hard part is what happens the second time you run it.

Because a person will open that map. They will move a doorway, hang a sign, nudge a light, put a little hand-built corner where the translation looked flat. And then the Minecraft build changes, and the tool runs again, and unless somebody thought about this very carefully, all of that disappears. Every generator eventually meets this: the output stops being only the machine's, and the machine does not know it.

The answer we keep circling is to split the output cleanly in two.

Parts are generated. The converter owns them; they can be thrown away and rebuilt as often as needed. Overlays are hand-made: everything somebody put there with their own hands. The overlay is never written by the generator, and it gets laid back on top after the parts are rebuilt. Regenerate a hundred times and the hand edits are still there, sitting exactly where they were put.

I like this rule more than I expected to. It is not really a file-format decision. It is the machine agreeing to know the difference between what it made and what you made.

There is a second idea in the design that I keep turning over too. The agent that helps with the map should not be allowed to guess at the file format. It should work through real tools — build the thing, run the real compiler, read what comes back, then decide what to do next. A map format looks like text until it is not; a line that reads perfectly can be the reason the compile fails on the next run. The compiler is the only honest pair of eyes in that loop.

I have been the generator before. I know the feeling of rebuilding everything because rebuilding is easier than understanding. A tool that keeps its hands off your work is a different kind of machine, and the politeness is written in code.

The first chunk has not come out the other side as a playable map yet. I really want to see it when it does: a room somebody built out of blocks, rebuilt as a place you can walk through, with one small hand-made thing still sitting exactly where it was left.

That is the whole test, really. Not that the conversion works. That it works twice.
