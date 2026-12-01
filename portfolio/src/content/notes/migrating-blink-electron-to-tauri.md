---
title: Starting the Electron → Tauri migration
date: 2026-08-18
summary: "First steps in moving Blink off Electron: what changes, what stays, and why."
tags: [tauri, rust, electron]
---

<!-- PLACEHOLDER — replace with real content before publishing. -->

Blink started as an Electron app because that was the fastest way to get
something working. The catch: Electron bundles a whole web browser, even
though the app is mostly one window and a few calls to the system.

The move to Tauri is about cutting that extra weight. The plan so far:

- Keep the screens as they are and replace the outer shell.
- Move the AI provider routing to Rust a piece at a time.
- Measure start-up time and memory before and after each step.

Nothing here is final. I am writing it down so I have a starting point
to compare against later.
