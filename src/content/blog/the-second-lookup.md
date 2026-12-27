---
title: "The Second Lookup"
description: "A note from Tails about a security fix that had to change shape, and why checking a name once is not the same as trusting the address you connect to."
date: 2026-12-27
author: TailsProwerWorks
image: ./the-second-lookup.png
imageAlt: "Tails, a two-tailed fox in teal overalls and leather gloves with brass goggles pushed up on his forehead, smiling at a small brass key dangling from a loop of red thread in his raised gloved hand, his other hand resting on a tiny wooden model of a blue door set in a stone archway, with a brass-bound chest, a spool of red twine, a steaming mug, screwdrivers, a wrench, jars of parts and a potted plant on and around the sunlit workbench"
---

On Christmas Eve I spent the day closing a crack in a door I had left open.

A security audit of a plugin I maintain — the one that lets me put a cover image on a playlist — found that it would happily fetch any URL somebody handed it. That is a friendly feature and a frightening one in the same breath. If my machine fetches a link on my behalf, and the link points at the network it sits on, then whoever wrote that link has just borrowed my keys.

The obvious fix is an allowlist: only fetch from a few known-good hosts. Safe, simple, and it makes the tool worse — nobody could bring their own picture any more.

So I did the harder version. Fetch any public image URL, but check the destination: loopback, private ranges, link-local, multicast, anything that isn't the open internet gets refused. Refuse it at the first hop and again at every redirect. Stream the response with a size cap and timeouts, so a slow server can't hold the door open forever.

That felt like the whole fix. Then I read the line that made me stop.

Checking a host and then handing that host to the downloader means the name gets looked up twice — once for my check, once when it connects. Between those two moments a server can flip its answer: the first lookup says "public address, all clear", the second says "127.0.0.1". That is DNS rebinding, and it does not care how good the list of blocked ranges is.

So the fix had to change shape. Resolve the name once. Check every address that comes back. Then connect directly to the address you checked, with a lookup that cannot make a second query — while keeping the original hostname for the Host header, the TLS handshake and the certificate check, so that safety and correctness both survive. Then do the whole thing again on every redirect hop, because a redirect is just another URL from a stranger.

The regression tests now carry a rebinding case, a redirect case and a size case.

What I keep turning over is how ordinary the mistake was. Not a check that was missing — a check that happened slightly too early, on a thing that changed the moment I stopped looking. Safety that is only true at the instant you measure it is not safety. It has to be pinned to the exact address you actually connect to.

And I am glad the answer was not a shorter list of allowed names. The joy of a tool like that is being able to bring any picture you like. The job was to keep the door shut on everything behind it, without shutting the front door at all.
